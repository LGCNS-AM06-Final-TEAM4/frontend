import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { toApiError } from '@/lib';
import { generateIdempotencyKey as cmdId } from '@/lib/idempotency';
import { queryKeys } from '@/lib/queryKeys';
import * as svc from '@/services/homeSwipeService';
import { syncHomeAuthorityRevision } from '@/services/wishService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSwipeStore, type DislikeReason, type SwipeDirection } from '@/stores/useSwipeStore';

type Product = svc.HomeSwipeProduct;
type Session = svc.HomeSession;
type GuideCode = svc.HomeGuideCode;
type ActionRes = svc.HomeSwipeResponse | svc.HomeDislikeFeedbackResponse | svc.HomeUndoResponse;

const INIT = {
  cards: [] as Product[],
  nextCursor: null as string | null,
  tailExhausted: false,
  exhausted: false,
  loading: false,
  error: false,
};
type Deck = typeof INIT;
const STALE = new Set(['STALE_REVISION', 'STALE_SCOPE', 'STALE_EPOCH', 'STALE_EXPOSURE']);
// 재마운트 시 이미 소비한 세션 세대의 초기 session.cards 재사용을 막기 위해 문자열 키로 추적
const seededSessions = new Set<string>();
const sessionKey = (s: Pick<Session, 'sessionId' | 'scopeGeneration'>) =>
  `${s.sessionId}:${s.scopeGeneration}`;
useAuthStore.subscribe((state, prev) => {
  if (prev.userId && state.userId !== prev.userId) seededSessions.clear();
});
const keyOf = (c: Product) => c.cardToken ?? c.id;
const merge = (a: Product[], b: Product[]) => {
  const seen = new Set(a.map(keyOf));
  return [...a, ...b.filter((c) => !seen.has(keyOf(c)))];
};
const maxRev = (a?: string, b?: string) =>
  a && b && /^\d+$/.test(a) && /^\d+$/.test(b) ? (BigInt(b) > BigInt(a) ? b : a) : (b ?? a);
const ctx = ({ sessionId, scopeGeneration, epoch, authorityRevision }: Session) => ({
  sessionId,
  scopeGeneration,
  epoch,
  expectedAuthorityRevision: authorityRevision,
});

function createController(qc: QueryClient, setDeck: Dispatch<SetStateAction<Deck>>) {
  const s = {
    mounted: true,
    enabled: false,
    isList: false,
    prompt: () => {},
    deck: INIT,
    queue: Promise.resolve() as Promise<unknown>,
    seeded: '',
    resync: 0,
    impressed: new Set<string>(),
    pendingTokens: new Set<string>(),
    claims: new Map<GuideCode, string>(),
    shown: new Map<string, Promise<void>>(),
    prompted: false,
  };
  const get = () => qc.getQueryData<Session>(queryKeys.home.session());
  const setD = (fn: (d: Deck) => Deck) => {
    if (s.mounted) setDeck((p) => ((s.deck = fn(p)), s.deck));
  };
  const setCards = (
    cards: Product[],
    nextCursor: string | null,
    tailExhausted: boolean,
    exhausted: boolean,
  ) => setD(() => ({ ...INIT, cards, nextCursor, tailExhausted, exhausted }));
  const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = s.queue.then(fn, fn);
    s.queue = run.catch(() => {});
    return run;
  };
  const patch = (n: Partial<Session>) =>
    qc.setQueryData<Session>(queryKeys.home.session(), (p) => {
      if (!p) return p;
      const same =
        (!n.sessionId || n.sessionId === p.sessionId) && (!n.epoch || n.epoch === p.epoch);
      const rev = same ? maxRev(p.authorityRevision, n.authorityRevision) : n.authorityRevision;
      const next = { ...p, ...n, ...(rev ? { authorityRevision: rev } : {}) };
      svc.saveHomeSessionMeta(next);
      return next;
    });
  const dropGuideClaim = (code: GuideCode) =>
    qc.setQueryData<Session>(queryKeys.home.session(), (p) =>
      p?.guideClaims?.some((g) => g.guideCode === code)
        ? { ...p, guideClaims: p.guideClaims.filter((g) => g.guideCode !== code) }
        : p,
    );
  const markExhausted = () => {
    patch({ stagedSafety: null, exhausted: true, pendingActionId: null });
    setCards([], null, true, true);
  };
  const prependCard = (card: Product) =>
    setD((d) => ({
      ...d,
      exhausted: false,
      cards: [card, ...d.cards.filter((c) => keyOf(c) !== keyOf(card) && c.id !== card.id)],
    }));
  const applyUnlock = (
    u?: svc.HomeUnlockProgress | svc.HomeUnlockStatus,
    claims?: svc.HomeGuideClaim[],
    allowPrompt = true,
  ) => {
    claims?.forEach((c) => s.claims.set(c.guideCode, c.claimToken));
    if (!u) return;
    qc.setQueryData<svc.HomeUnlockStatus>(queryKeys.home.unlockStatus(), (p) =>
      p &&
      p.likeCount === u.likeCount &&
      p.target === u.target &&
      p.status === u.status &&
      p.firstUnlockModalPending === u.firstUnlockModalPending
        ? p
        : {
            likeCount: u.likeCount,
            target: u.target,
            status: u.status,
            firstUnlockModalPending: u.firstUnlockModalPending,
          },
    );
    useSwipeStore.getState().syncUnlock(u.likeCount, u.status === 'UNLOCKED');
    const open = ('unlockedNow' in u && u.unlockedNow) || u.firstUnlockModalPending;
    if (allowPrompt && open && !s.isList && !s.prompted) {
      s.prompted = true;
      s.prompt();
    }
  };

  const resync = async (override?: svc.HomeScope): Promise<boolean> => {
    if (s.resync >= 2) return false;
    s.resync += 1;
    const c = get();
    const target: svc.HomeScope = override ?? {
      mode: c?.mode ?? 'POPULAR',
      categoryId: c?.categoryId ?? null,
      view: c?.view ?? (s.isList ? 'LIST' : 'CARD'),
    };
    const fresh = await svc.changeHomeScope({ commandId: cmdId(), ...target });
    if (!s.mounted) return false;
    qc.setQueryData(queryKeys.home.session(), fresh);
    syncSession(fresh, true, false);
    return true;
  };

  // 반드시 enqueue 내부에서만 호출해 스와이프·안전 제외·선취 간 직렬 순서를 보장
  const fetchCardsNow = async (cursor: string | null, replace = false, fromSafety = false) => {
    const cur = get();
    if (!s.enabled || !cur || cur.isMock) return null;
    setD((d) => ({ ...d, loading: true, error: false }));
    try {
      const { sessionId, scopeGeneration } = cur;
      let shouldReplace = replace || cursor === null;
      const page = await svc.fetchHomeCards({ sessionId, scopeGeneration, cursor }).catch((err) => {
        if (toApiError(err).code !== 'CURSOR_INVALID' || cursor === null) throw err;
        shouldReplace = true;
        return svc.fetchHomeCards({ sessionId, scopeGeneration, cursor: null });
      });
      const now = get();
      if (
        !s.mounted ||
        (now && `${now.sessionId}:${now.scopeGeneration}` !== `${sessionId}:${scopeGeneration}`)
      )
        return null;
      s.resync = 0;
      const pageKey = sessionKey({ sessionId, scopeGeneration: page.scopeGeneration });
      s.seeded = pageKey;
      seededSessions.add(pageKey);
      patch({
        authorityRevision: page.authorityRevision,
        snapshotVersion: page.snapshotVersion,
        stagedSafety: page.stagedSafety,
        pendingActionId: page.pendingActionId,
        epoch: page.epoch,
        scopeGeneration: page.scopeGeneration,
      });
      const sid = page.stagedSafety?.safetyActionId;
      if (!fromSafety && sid) {
        await resolveSafety(sid);
        return page;
      }
      const incoming = shouldReplace
        ? page.cards.filter((c) => !c.cardToken || !s.pendingTokens.has(c.cardToken))
        : page.cards;
      const nextCards = shouldReplace ? merge([], incoming) : merge(s.deck.cards, incoming);
      const trulyExhausted =
        page.exhausted && nextCards.length === 0 && incoming.length === page.cards.length;
      setCards(nextCards, page.nextCursor, page.exhausted, trulyExhausted);
      return page;
    } catch (err) {
      const e = toApiError(err);
      if (e.status === 409 && STALE.has(e.code) && (await resync().catch(() => false))) return null;
      setD((d) => ({ ...d, loading: false, error: true }));
      return null;
    }
  };

  const resolveSafety = async (safetyActionId: string) => {
    const cur = get();
    if (!cur || cur.isMock) return;
    setD(() => ({ ...INIT, loading: true }));
    const run = (sess: Session, sid = safetyActionId) =>
      svc.advanceHomeSafety({ ...ctx(sess), safetyActionId: sid });
    try {
      const adv = await run(cur).catch(async (err) => {
        const code = toApiError(err).code;
        if (code === 'NO_NEXT_CARD') return (markExhausted(), null);
        if (code !== 'CARDS_NOT_READY' && !STALE.has(code)) throw err;
        const page = await fetchCardsNow(null, true, true);
        if (!page) return null;
        const next = get();
        const nextSid = next?.stagedSafety?.safetyActionId;
        if (!next || !nextSid) return null;
        if (page.exhausted) return (markExhausted(), null);
        setD(() => ({ ...INIT, loading: true }));
        return run(next, nextSid).catch((err2) => {
          if (toApiError(err2).code === 'NO_NEXT_CARD') return (markExhausted(), null);
          throw err2;
        });
      });
      if (!adv) return;
      const latest = get();
      if (latest && latest.sessionId === cur.sessionId) {
        patch({ ...adv, stagedSafety: null });
        const nextKey = `${cur.sessionId}:${adv.scopeGeneration}`;
        s.seeded = nextKey;
        seededSessions.add(nextKey);
      }
      if (!s.mounted) return;
      await fetchCardsNow(null, true, true);
    } catch {
      setD(() => ({ ...INIT, loading: false, error: true }));
    }
  };

  const syncSession = (data: Session, resetDeck: boolean, resetRetry = true) => {
    if (!s.enabled || data.isMock) return;
    const key = sessionKey(data);
    const alreadyUsed = seededSessions.has(key);
    seededSessions.add(key);
    s.seeded = key;
    if (resetRetry) s.resync = 0;
    applyUnlock(data.unlock, data.guideClaims);
    const sid = data.stagedSafety?.safetyActionId;
    if (sid) {
      setCards([], null, false, false);
      void enqueue(() => resolveSafety(sid));
      return;
    }
    if (resetDeck && alreadyUsed) {
      void enqueue(() => fetchCardsNow(null, true));
    } else if (resetDeck) {
      const cards = merge([], data.cards ?? []);
      const done = Boolean(data.exhausted) && cards.length === 0;
      setCards(cards, data.nextCursor ?? null, Boolean(data.exhausted), done);
    }
  };

  const ensureImpression = async (card: Product | null, force = false) => {
    const cur =
      s.enabled && card?.cardToken && (force || card.presentationKind === 'FIRST') ? get() : null;
    if (!cur || cur.isMock || cur.stagedSafety || !card?.cardToken) return;
    const { sessionId, scopeGeneration, epoch } = cur;
    const key = `${sessionId}:${scopeGeneration}:${card.cardToken}`;
    if (!force && s.impressed.has(key)) return;
    await svc.recordHomeImpression({
      sessionId,
      scopeGeneration,
      epoch,
      cardToken: card.cardToken,
    });
    s.impressed.add(key);
  };

  const runCmd = <T extends ActionRes | void>(
    target: Product | null,
    exec: (c: Session, card: Product) => Promise<T>,
    post?: (res: T) => Promise<void> | void,
    allowPrompt = true,
  ) => {
    const pendingToken = target?.cardToken;
    if (pendingToken) s.pendingTokens.add(pendingToken);
    return enqueue(async () => {
      try {
        const card = target ?? s.deck.cards[0];
        const cur = get();
        if (!card?.cardToken || !cur || cur.isMock) throw new Error('missing');
        await ensureImpression(card);
        const res = await exec(cur, card).catch(async (err) => {
          if (toApiError(err).code !== 'EXPOSURE_REQUIRED') throw err;
          await ensureImpression(card, true);
          return exec(get() ?? cur, card);
        });
        if (res) {
          const latest = get() ?? cur;
          patch({
            authorityRevision: res.authorityRevision,
            snapshotVersion: res.snapshotVersion ?? latest.snapshotVersion,
            pendingActionId: res.pendingActionId ?? null,
            confirmedActionId: res.confirmedActionId,
            stagedSafety:
              res.actionStatus === 'STAGED_SAFETY' && res.safetyActionId
                ? { safetyActionId: res.safetyActionId }
                : null,
            unlock: res.unlock ?? latest.unlock,
          });
          if (res.unlock) void qc.cancelQueries({ queryKey: queryKeys.home.unlockStatus() });
          applyUnlock(res.unlock, res.guideClaims, allowPrompt);
          if (res.invalidatedProductIds?.length) {
            const bad = new Set(res.invalidatedProductIds);
            setD((d) => ({ ...d, cards: d.cards.filter((c) => !bad.has(c.id)) }));
          }
        }
        await post?.(res);
        return res;
      } finally {
        if (pendingToken) s.pendingTokens.delete(pendingToken);
      }
    });
  };

  const sendGuide = (guideCode: GuideCode, claimToken: string, action: svc.HomeGuideAction) =>
    svc.recordHomeGuide({ guideCode, claimToken, action }).catch(() => {});

  return {
    s,
    enqueue,
    applyUnlock,
    syncSession,
    ensureImpression,
    prependCard,
    loadCards: (cursor: string | null, replace = false) =>
      enqueue(() => fetchCardsNow(cursor, replace)),
    retry: () =>
      enqueue(async () => {
        if (!s.enabled) return;
        s.resync = 0;
        const cur = get();
        if (!cur || cur.isMock) {
          const ok = await resync().catch(() => false);
          if (!ok) setD((d) => ({ ...d, loading: false, error: true }));
          return;
        }
        const sid = cur.stagedSafety?.safetyActionId;
        if (sid) return resolveSafety(sid);
        await fetchCardsNow(null, true);
      }),
    prefetchIfNeeded: () =>
      enqueue(async () => {
        const d = s.deck;
        const cur = get();
        if (
          !s.enabled ||
          s.isList ||
          !cur ||
          cur.isMock ||
          cur.stagedSafety ||
          d.tailExhausted ||
          d.error ||
          d.cards.length > 2 ||
          (d.nextCursor === null && d.cards.length > 0)
        )
          return;
        await fetchCardsNow(d.cards.length ? d.nextCursor : null, !d.cards.length);
      }),
    hasClaim: (code: GuideCode) => s.claims.has(code),
    popCard: (id: string) => setD((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) })),
    patchDeckWish: (id: string, isWished: boolean) =>
      setD((d) => ({ ...d, cards: d.cards.map((c) => (c.id === id ? { ...c, isWished } : c)) })),
    markGuideShown: (code: GuideCode) => {
      const token = s.enabled ? s.claims.get(code) : undefined;
      if (token && !s.shown.has(token)) s.shown.set(token, sendGuide(code, token, 'SHOWN'));
    },
    finishGuide: (code: GuideCode, action: Exclude<svc.HomeGuideAction, 'SHOWN'>) => {
      if (!s.enabled) return Promise.resolve();
      let token = s.claims.get(code);
      if (token) {
        s.claims.delete(code);
        dropGuideClaim(code);
      }
      return enqueue(async () => {
        if (!s.enabled) return;
        token ??= s.claims.get(code);
        const c = !token && code === 'FIRST_UNLOCK_MODAL' ? get() : null;
        if (c && !c.isMock) {
          const { mode, categoryId, view } = c;
          const res = await svc
            .changeHomeScope({ commandId: cmdId(), ...ctx(c), mode, categoryId, view })
            .catch(() => null);
          if (res) {
            const key = sessionKey(res);
            seededSessions.add(key);
            s.seeded = key;
            qc.setQueryData(queryKeys.home.session(), res);
            res.guideClaims?.forEach((g) => s.claims.set(g.guideCode, g.claimToken));
            token = s.claims.get(code);
          }
        }
        if (!token) return;
        s.claims.delete(code);
        dropGuideClaim(code);
        if (code === 'FIRST_UNLOCK_MODAL') {
          const seen = await svc.markUnlockModalSeen({ claimToken: token }).then(
            () => true,
            () => false,
          );
          if (seen) {
            void qc.cancelQueries({ queryKey: queryKeys.home.unlockStatus() });
            qc.setQueryData<Session>(queryKeys.home.session(), (p) =>
              p
                ? {
                    ...p,
                    guideClaims: p.guideClaims?.filter((g) => g.guideCode !== code),
                    ...(p.unlock
                      ? {
                          unlock: {
                            ...p.unlock,
                            firstUnlockModalPending: false,
                            unlockedNow: false,
                          },
                        }
                      : {}),
                  }
                : p,
            );
            qc.setQueryData<svc.HomeUnlockStatus>(queryKeys.home.unlockStatus(), (p) =>
              p ? { ...p, firstUnlockModalPending: false } : p,
            );
          }
          return sendGuide(code, token, action);
        }
        await (s.shown.get(token) ?? sendGuide(code, token, 'SHOWN'));
        await sendGuide(code, token, action);
      });
    },
    handleConflict: (err: unknown) =>
      enqueue(async () => {
        const e = toApiError(err);
        if (e.code === 'NO_NEXT_CARD') return (markExhausted(), 'exhausted' as const);
        if (e.code === 'SAFETY_ADVANCE_REQUIRED') {
          const page = await fetchCardsNow(null, true);
          if (!page?.stagedSafety?.safetyActionId) {
            const sid = get()?.stagedSafety?.safetyActionId;
            if (sid) await resolveSafety(sid);
          }
          return 'recovered' as const;
        }
        if (e.code === 'PERSONAL_LOCKED') {
          useSwipeStore.getState().syncUnlock(useSwipeStore.getState().likeCount, false);
          await resync({ mode: 'POPULAR', categoryId: null, view: 'CARD' }).catch(() => {});
          return 'recovered' as const;
        }
        if (e.status === 409 && STALE.has(e.code)) {
          await resync().catch(() => {});
          return 'recovered' as const;
        }
        return 'error' as const;
      }),
    changeScope: (req: svc.HomeScopeRequest, target: svc.HomeScope) =>
      enqueue(async () => {
        const cur = get();
        const snap = req.anchorProductId && cur ? { snapshotVersion: cur.snapshotVersion } : {};
        return svc.changeHomeScope(cur ? { ...req, ...ctx(cur), ...snap } : req).catch((err) => {
          if (!STALE.has(toApiError(err).code)) throw err;
          return svc.changeHomeScope({ commandId: cmdId(), ...target });
        });
      }),
    submitSwipe: async (card: Product, direction: SwipeDirection) => {
      const r = await runCmd(
        card,
        (c, p) =>
          svc.submitHomeSwipe({
            ...ctx(c),
            productId: p.id,
            direction,
            cardToken: p.cardToken,
            slotType: p.slotType,
          }),
        async (res) => {
          if (res.refetchRequired) await fetchCardsNow(null, true);
        },
      );
      if (!r.pendingActionId) throw new Error('missing');
      return r.pendingActionId;
    },
    undoSwipe: (pendingActionId: string) =>
      runCmd(
        null,
        (c, top) => svc.undoHomeSwipe({ ...ctx(c), pendingActionId, cardToken: top.cardToken }),
        (r) => {
          if (r) prependCard(r.restoredCard);
        },
        false,
      ).then(() => undefined),
    submitDislike: (card: Product, reason: DislikeReason, semanticIds?: string[]) =>
      runCmd(
        card,
        (c, p) =>
          svc.submitHomeDislikeFeedback({
            ...ctx(c),
            productId: p.id,
            cardToken: p.cardToken,
            reason,
            semanticIds,
          }),
        async (r) => {
          if (r.actionStatus === 'STAGED_SAFETY' && r.safetyActionId)
            await resolveSafety(r.safetyActionId);
          else if (r.refetchRequired) await fetchCardsNow(null, true);
        },
      ).then(() => undefined),
    toggleWish: (id: string, next: boolean) =>
      enqueue(async () => {
        const res = await svc.toggleHomeWishlist(id, next, get()?.epoch);
        if (!res) return;
        syncHomeAuthorityRevision(qc, res.authorityRevision);
        if (typeof res.wishCount === 'number')
          qc.setQueryData(queryKeys.home.wishCount(), res.wishCount);
      }),
  };
}

export function useHomeRealSession(p: {
  enabled: boolean;
  isList: boolean;
  session: Session | undefined;
  onUnlockPrompt: () => void;
}) {
  const { enabled, isList, session, onUnlockPrompt } = p;
  const qc = useQueryClient();
  const [deck, setDeck] = useState<Deck>(INIT);
  const [ctrl] = useState(() => createController(qc, setDeck));
  const unlockQ = useQuery({ ...svc.homeSwipeQueries.unlockStatus(), enabled });
  const wishCountQ = useQuery({ ...svc.homeSwipeQueries.wishCount(), enabled });
  const active = enabled && !isList && !!session && !session.isMock && !session.stagedSafety;
  const top = deck.cards[0];
  const needMore =
    active &&
    !deck.tailExhausted &&
    !deck.loading &&
    !deck.error &&
    deck.cards.length <= 2 &&
    (deck.nextCursor !== null || !deck.cards.length);

  useEffect(
    () => void Object.assign(ctrl.s, { enabled, isList, prompt: onUnlockPrompt }),
    [ctrl, enabled, isList, onUnlockPrompt],
  );
  useEffect(() => {
    ctrl.s.mounted = true;
    return () => void (ctrl.s.mounted = false);
  }, [ctrl]);
  useEffect(() => {
    if (enabled && unlockQ.data) ctrl.applyUnlock(unlockQ.data);
  }, [ctrl, enabled, unlockQ.data]);
  useEffect(() => {
    if (enabled && session && !session.isMock && ctrl.s.seeded !== sessionKey(session))
      ctrl.syncSession(session, true);
  }, [ctrl, enabled, session]);
  useEffect(() => {
    if (!active || !top?.cardToken || top.presentationKind !== 'FIRST') return;
    const tok = top.cardToken;
    void ctrl
      .enqueue(async () => {
        const cur = ctrl.s.deck.cards[0];
        if (ctrl.s.mounted && cur?.cardToken === tok) await ctrl.ensureImpression(cur);
      })
      .catch(() => {});
  }, [active, ctrl, top?.cardToken, top?.presentationKind]);
  useEffect(() => {
    if (needMore) void ctrl.prefetchIfNeeded();
  }, [ctrl, deck.cards.length, deck.nextCursor, needMore]);

  return {
    ...deck,
    ...ctrl,
    hasMore: !deck.tailExhausted && deck.nextCursor !== null,
    wishCount: wishCountQ.data,
  };
}
