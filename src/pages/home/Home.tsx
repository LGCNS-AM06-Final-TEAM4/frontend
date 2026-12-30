import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import EmptyState from '@/components/EmptyState';
import { toast } from '@/components/Toast';
import { DISLIKE_REASON_LABEL, DISLIKE_TOAST_MS, EXCLUDED_EMPTY } from '@/constants/homeDislike';
import { HOME_LIST_ERROR_COPY } from '@/constants/homeViews';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { queryKeys } from '@/lib/queryKeys';
import * as svc from '@/services/homeSwipeService';
import { patchHomeWishlistCache } from '@/services/wishService';
import { useCartStore } from '@/stores/useCartStore';
import {
  useSwipeStore,
  type DislikeReason,
  type SwipeDirection,
  type SwipeFeed,
} from '@/stores/useSwipeStore';
import { useToastStore } from '@/stores/useToastStore';
import DislikeReasonSheet from './components/DislikeReasonSheet';
import HomeEndScreen from './components/HomeEndScreen';
import HomeHeader from './components/HomeHeader';
import HomeListView, { HomeListSkeleton } from './components/HomeListView';
import HomeOverlays, {
  type HomeOverlayKind,
  type HomeTargetKey,
  type OverlayAction,
} from './components/HomeOverlays';
import SwipeCardDeck, { SwipeCardSkeleton } from './components/SwipeCardDeck';
import { useHomeRealSession } from './hooks/useHomeRealSession';
import { Page } from './Home.styles';

type PendingSwipe = { seq: number; productId: string; feed: SwipeFeed; promise: Promise<string> };
type NextOv = Exclude<HomeOverlayKind, 'none'>;
type ScopeChange = {
  feed?: SwipeFeed;
  categoryId?: string | null;
  view?: svc.HomeScope['view'];
  anchorProductId?: string;
  restart?: boolean;
  // 화면이 바뀌기 전에 함께 반영할 상태
  onCommit?: () => void;
};
const NO_ANCHOR = { card: null as string | null, list: null as string | null };
const ALL_CATEGORY: svc.HomeCategory[] = [{ categoryId: null, name: '전체', order: 0 }];
const END_PREVIEWS = ['end', 'end-empty', 'end-null'] as const;
const isEndPreview = (v: string | null): v is (typeof END_PREVIEWS)[number] =>
  END_PREVIEWS.some((p) => p === v);
const isSameScope = (a: svc.HomeScope, b: svc.HomeScope) =>
  a.mode === b.mode && a.categoryId === b.categoryId;
const EMPTY = {
  error: ['surprised', '추천 상품을 불러오지 못했어요', '잠시 후 다시 시도해 주세요', '다시 시도'],
  done: [
    'sleep',
    '준비된 상품을 모두 봤어요',
    '다시 불러오면 처음부터 탐색할 수 있어요',
    '다시 불러오기',
  ],
  excluded: EXCLUDED_EMPTY,
  idle: ['sleep', '추천 상품을 준비 중이에요', '곧 취향에 맞는 상품을 만나보실 수 있어요', ''],
} as const;

export default function Home() {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const s = useSwipeStore();
  const { feed, categoryId, tasteUnlocked: unlocked, lastSwipe, coachmarkSeen } = s;
  const { dislikedReasonsByProduct, excludedSemanticIds } = s;
  const dismissed = s.dismissedIdsByFeed[feed];

  const scopeKey = `${feed}:${categoryId}`;
  const isList = feed === 'popular' && params.get('view') === 'list';
  const scope: svc.HomeScope = {
    mode: feed === 'taste' ? 'PERSONAL' : 'POPULAR',
    categoryId,
    view: isList ? 'LIST' : 'CARD',
  };
  const syncKey = JSON.stringify(scope);
  const mock = import.meta.env.DEV ? params.get('mock') : null;
  const endPreview = isEndPreview(mock) ? mock : undefined;

  const [tipOpen, setTipOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [anchors, setAnchors] = useState(NO_ANCHOR);
  const [switching, setSwitching] = useState(false);
  const [syncFailed, setSyncFailed] = useState('');
  const [renderGen, setRenderGen] = useState(0);
  const [deckReset, setDeckReset] = useState(0);
  const scopeRef = useRef({
    busy: false,
    mounted: true,
    gen: 0,
    abortedFling: false,
    // 주소에 아직 반영되지 않은 보기 방식
    nextView: null as svc.HomeScope['view'] | null,
  });
  const gridRef = useRef<HTMLUListElement>(null);
  const wishRef = useRef(0);
  const [overlay, setOverlay] = useState<HomeOverlayKind>('none');
  const [undoTarget, setUndoTarget] = useState<{
    product: svc.HomeSwipeProduct;
    scopeKey: string;
  } | null>(null);

  // 시트가 열린 사이 실패 롤백으로 현재 카드가 바뀔 수 있어 연 시점의 상품을 고정
  const [dislikeTarget, setDislikeTarget] = useState<svc.HomeSwipeProduct | null>(null);
  const [dislikeOpen, setDislikeOpen] = useState(false);

  const swRef = useRef({ seq: 0, pending: null as PendingSwipe | null, undoing: -1 });
  const wishMap = useRef(new Map<string, { chain: Promise<void>; seq: number; ok: boolean }>());
  const ovRef = useRef({
    current: 'none' as HomeOverlayKind,
    closing: false,
    queued: null as NextOv | null,
    tipTimer: 0,
  });
  const elRefs = useRef<Partial<Record<HomeTargetKey, HTMLButtonElement | null>>>({});
  const setRef = useCallback(
    (k: HomeTargetKey) => (el: HTMLButtonElement | null) => void (elRefs.current[k] = el),
    [],
  );

  const isMock = svc.isHomeMock();
  const feedOptions = svc.homeSwipeQueries.feed({
    feed,
    categoryId,
    anchorProductId: anchors.card,
  });
  const q = useInfiniteQuery({ ...feedOptions, enabled: isMock });
  const categories = useQuery(svc.homeSwipeQueries.categories());
  const sessionOptions = svc.homeSwipeQueries.session(scope);
  const session = useQuery(sessionOptions);
  const { fetchNextPage } = q;

  const openUnlockOverlay = useCallback(() => {
    if (ovRef.current.current === 'onboarding') {
      useSwipeStore.getState().markCoachmarkSeen('swipe');
      closeOverlay('tasteUnlocked');
    } else if (ovRef.current.closing) ovRef.current.queued = 'tasteUnlocked';
    else setOverlay('tasteUnlocked');
  }, []);

  const real = useHomeRealSession({
    enabled: !isMock,
    isList,
    session: session.data,
    onUnlockPrompt: openUnlockOverlay,
  });
  const isLoading = mock === 'loading' || (isMock ? q.isPending : session.isPending);

  // DEV에서 ?mock ↔ 실API URL 전환 시 이전 모드 세션 캐시를 제거해 다시 조회
  useEffect(() => {
    if (session.data && Boolean(session.data.isMock) !== isMock) {
      qc.removeQueries({ queryKey: queryKeys.home.session() });
    }
  }, [isMock, qc, session.data]);

  useLayoutEffect(() => {
    ovRef.current.current = overlay;
  }, [overlay]);

  useEffect(() => {
    const [sw, ov, sc] = [swRef.current, ovRef.current, scopeRef.current];
    sc.mounted = true;
    return () => {
      sc.mounted = false;
      sw.seq += 1;
      sw.pending = null;
      ov.current = 'none';
      ov.closing = false;
      ov.queued = null;
      clearTimeout(ov.tipTimer);
    };
  }, []);

  useEffect(() => {
    const { setExtraBottomInset } = useToastStore.getState();
    setExtraBottomInset(isList ? 0 : 96);
    return () => setExtraBottomInset(0);
  }, [isList]);

  useLayoutEffect(() => void window.scrollTo(0, 0), [isList, categoryId]);

  const all = isMock
    ? [...new Map((q.data?.pages ?? []).flatMap((p) => p.items).map((i) => [i.id, i])).values()]
    : real.cards;
  const dis = dismissed.length ? new Set(dismissed) : null;
  const allowed = isMock
    ? all.filter(
        (i) =>
          dislikedReasonsByProduct[i.id]?.reason !== 'CANNOT_EAT' &&
          !i.ingredients?.some((v) => excludedSemanticIds.includes(v.semanticId)),
      )
    : all;
  const cards = isMock && dis ? allowed.filter((i) => !dis.has(i.id)) : allowed;
  const cur = cards[0] ?? null;
  // 피드를 새로 받는 동안 찜 배지가 사라지지 않게 직전 값을 씀
  const wishCount =
    (isMock ? q.data?.pages.at(-1)?.wishlistCount : real.wishCount) ?? wishRef.current;
  useEffect(() => {
    wishRef.current = wishCount;
  }, [wishCount]);

  const needMore =
    isMock &&
    !isLoading &&
    q.fetchStatus === 'idle' &&
    !q.isFetchNextPageError &&
    q.hasNextPage &&
    cards.length <= 2;
  useEffect(() => {
    if (needMore) void fetchNextPage();
  }, [fetchNextPage, needMore]);

  const showIntro = isMock ? !coachmarkSeen.swipe : real.hasClaim('HOME_INTRO');
  useEffect(() => {
    if (
      !isLoading &&
      cur &&
      !isList &&
      !endPreview &&
      !categoryOpen &&
      showIntro &&
      overlay === 'none' &&
      !dislikeOpen &&
      !ovRef.current.closing &&
      !ovRef.current.queued
    )
      setOverlay('onboarding');
  }, [
    categoryOpen,
    cur,
    dislikeOpen,
    endPreview,
    isList,
    isLoading,
    overlay,
    session.data,
    showIntro,
  ]);

  const { markGuideShown } = real;
  useEffect(() => {
    if (isMock) return;
    if (overlay === 'onboarding') markGuideShown('HOME_INTRO');
    else if (overlay === 'tasteCoachmark') markGuideShown('TASTE_TAB_COACHMARK');
  }, [isMock, markGuideShown, overlay]);

  const resetPending = () => {
    swRef.current.seq += 1;
    swRef.current.pending = null;
    setUndoTarget(null);
  };

  // 서버가 받아들인 뒤에만 화면을 바꿔, 실패하면 되돌리기 대기가 그대로 남음
  const changeScope = async ({ anchorProductId, onCommit, ...next }: ScopeChange) => {
    const sc = scopeRef.current;
    if (sc.busy) return false;
    sc.busy = true;
    sc.gen += 1;
    sc.abortedFling = false;
    setRenderGen(sc.gen);
    setSwitching(true);
    const nextFeed = next.feed ?? feed;
    const target: svc.HomeScope = {
      mode: nextFeed === 'taste' ? 'PERSONAL' : 'POPULAR',
      categoryId: next.categoryId === undefined ? categoryId : next.categoryId,
      view: nextFeed === 'taste' ? 'CARD' : (next.view ?? scope.view),
    };
    try {
      const prev = await qc.ensureQueryData(sessionOptions);
      const same = isSameScope(prev, target);
      const leavesList = same && prev.view === 'LIST' && target.view === 'CARD';
      const req: svc.HomeScopeRequest = {
        commandId: generateIdempotencyKey(),
        sessionId: prev.sessionId,
        scopeGeneration: prev.scopeGeneration,
        epoch: prev.epoch,
        expectedAuthorityRevision: prev.authorityRevision,
        ...target,
        ...(anchorProductId
          ? { anchorProductId, snapshotVersion: prev.snapshotVersion }
          : (next.restart || leavesList) && { restart: true }),
      };
      const data = isMock ? await svc.changeHomeScope(req) : await real.changeScope(req, target);
      qc.setQueryData(sessionOptions.queryKey, data);
      if (!isMock)
        real.syncSession(data, !same || Boolean(next.restart || anchorProductId || leavesList));
      if (!sc.mounted) return false;
      if (!same) {
        resetPending();
        setAnchors(NO_ANCHOR);
      }
      onCommit?.();
      setSyncFailed('');
      s.setFeed(nextFeed);
      s.setCategory(target.categoryId);
      if ((params.get('view') === 'list') !== (target.view === 'LIST')) {
        sc.nextView = target.view;
        setParams(target.view === 'LIST' ? { view: 'list' } : {}, { replace: true });
      }
      return true;
    } catch {
      setSyncFailed(syncKey);
      if (sc.mounted) toast('화면을 바꾸지 못했어요. 다시 시도해 주세요', { type: 'danger' });
      return false;
    } finally {
      sc.busy = false;
      if (sc.mounted) setSwitching(false);
      if (sc.abortedFling) setDeckReset((v) => v + 1);
    }
  };

  // 주소 직접 진입이나 탭바 이동처럼 changeScope를 거치지 않고 화면이 바뀐 경우 서버 세션을 맞춤
  useEffect(() => {
    const sc = scopeRef.current;
    const now = qc.getQueryData(sessionOptions.queryKey);
    // 주소는 세션보다 늦게 바뀌므로, 반영되기 전의 화면과 비교해 되돌리지 않게 기다림
    if (sc.nextView && sc.nextView !== scope.view) return;
    sc.nextView = null;
    if (!now || sc.busy || syncFailed === syncKey) return;
    if (isSameScope(now, scope) && now.view === scope.view) return;
    void changeScope({});
    // 화면 조건이 바뀌거나, 세션 생성·전환이 끝나거나, 다시 시도를 누른 때만 비교함
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isList, feed, categoryId, syncFailed, switching, session.isSuccess]);

  const closeOverlay = (queued: NextOv | null = null) => {
    ovRef.current.closing = true;
    ovRef.current.queued = queued;
    setOverlay('none');
  };

  const onOverlayClosed = useCallback(() => {
    ovRef.current.closing = false;
    const next = ovRef.current.queued;
    if (!next) return;
    ovRef.current.queued = null;
    setOverlay((prev) => (prev === 'none' ? next : prev));
  }, []);

  const onFeedSelect = (next: SwipeFeed) => {
    if (next === 'taste' && !unlocked) {
      setTipOpen(true);
      clearTimeout(ovRef.current.tipTimer);
      ovRef.current.tipTimer = window.setTimeout(() => setTipOpen(false), 3000);
      return;
    }
    if (next === feed) return;
    if (next === 'taste' && categoryId !== null)
      return void toast('내 취향은 전체에서 볼 수 있어요');
    setTipOpen(false);
    if (ovRef.current.queued === 'onboarding') ovRef.current.queued = null;
    void changeScope({ feed: next });
  };

  const onCategoryOpenChange = (open: boolean) => {
    setTipOpen(false);
    setCategoryOpen(open);
    if (open && categories.isError) void categories.refetch();
  };

  const onCategorySelect = (id: string | null) => {
    setCategoryOpen(false);
    if (id !== categoryId) void changeScope({ categoryId: id });
  };

  const onViewToggle = async (headerBottom: number) => {
    setTipOpen(false);
    if (!isList) {
      const list = cur?.id ?? null;
      await changeScope({ view: 'LIST', onCommit: () => setAnchors((a) => ({ ...a, list })) });
      return;
    }
    // 절반 넘게 보이는 첫 상품을 지금 보고 있는 상품으로 봄
    const top = [
      ...(gridRef.current?.querySelectorAll<HTMLElement>('[data-product-id]') ?? []),
    ].find((el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 > headerBottom;
    })?.dataset.productId;
    await changeScope({
      view: 'CARD',
      anchorProductId: top,
      onCommit: () => {
        if (!top || top === cur?.id) return;
        s.restoreCard('popular', top);
        setAnchors((a) => ({ ...a, card: top }));
      },
    });
  };

  const onSwipeCommit = (direction: SwipeDirection) => {
    // 화면 전환과 겹친 스와이프는 버리고, 날아간 카드는 덱을 새로 그려 되돌림
    const sc = scopeRef.current;
    if (sc.busy) return void (sc.abortedFling = true);
    if (sc.gen !== renderGen) return setDeckReset((v) => v + 1);
    if (!cur) return;
    setTipOpen(false);
    if (ovRef.current.queued === 'onboarding') ovRef.current.queued = null;
    const targetCard = cur;
    const seq = ++swRef.current.seq;
    const productId = targetCard.id;
    const ownerUserId = useSwipeStore.getState().ownerUserId;
    const { unlockedNow, showSkipNotice } = s.swipe({ productId, direction, feed, seq }, !isMock);
    if (isMock) s.dismissCard(feed, productId);
    else real.popCard(productId);
    const promise = isMock
      ? svc.submitHomeSwipe({ productId, direction, cardToken: targetCard.cardToken }).then((r) => {
          if (!r.pendingActionId) throw new Error('missing');
          return r.pendingActionId;
        })
      : real.submitSwipe(targetCard, direction);
    swRef.current.pending = { seq, productId, feed, promise };
    setUndoTarget({ product: targetCard, scopeKey });
    void promise.catch(async (err) => {
      const store = useSwipeStore.getState();
      if (swRef.current.pending?.seq === seq) {
        swRef.current.pending = null;
        setUndoTarget(null);
      }
      if (!isMock) {
        const outcome = await real.handleConflict(err);
        if (outcome === 'exhausted') return;
        if (outcome === 'error') real.prependCard(targetCard);
      }
      const wasUnlocked = store.tasteUnlocked;
      if (
        !store.revertFailedSwipe(
          feed,
          productId,
          direction,
          unlockedNow,
          ownerUserId,
          seq,
          undefined,
          !isMock,
        )
      )
        return;
      if (wasUnlocked && !useSwipeStore.getState().tasteUnlocked) {
        if (ovRef.current.queued === 'tasteUnlocked' || ovRef.current.queued === 'tasteCoachmark') {
          ovRef.current.queued = null;
        }
        if (
          ovRef.current.current === 'tasteUnlocked' ||
          ovRef.current.current === 'tasteCoachmark'
        ) {
          closeOverlay();
        }
        if (useSwipeStore.getState().feed === 'taste') {
          // 화면은 바로 인기순으로 되돌리고 서버 세션도 함께 맞춤
          void changeScope({ feed: 'popular', categoryId: null, view: 'CARD' });
          store.setFeed('popular');
        }
      }
      if (scopeRef.current.mounted)
        toast('반영에 실패했어요. 다시 시도해 주세요', { type: 'danger' });
    });
    if (showSkipNotice) toast('넘긴 카드는 취향에 반영되지 않아요');
    if (isMock && unlockedNow) openUnlockOverlay();
  };

  const onUndo = async () => {
    const sw = swRef.current;
    const p = sw.pending;
    if (!lastSwipe || scopeRef.current.busy) return;
    if (
      !p ||
      p.productId !== lastSwipe.productId ||
      (lastSwipe.seq !== undefined && p.seq !== lastSwipe.seq)
    )
      return void toast('되돌리기에 실패했어요', { type: 'danger' });
    if (sw.undoing === p.seq) return;
    sw.undoing = p.seq;
    try {
      const pendingActionId = await p.promise;
      if (sw.seq !== p.seq) return;
      if (isMock) await svc.undoHomeSwipe({ pendingActionId, productId: p.productId });
      else await real.undoSwipe(pendingActionId);
      if (sw.seq !== p.seq || !scopeRef.current.mounted) return;
      const undone = useSwipeStore.getState().undo();
      if (!undone) return;
      sw.pending = null;
      setUndoTarget(null);
      if (isMock) {
        // 리스트에서 고른 상품부터 이어 보던 중이면 피드에 없을 수 있어 맨 앞에 다시 넣음
        const product = undoTarget?.product;
        if (product?.id === undone.productId)
          qc.setQueryData(
            feedOptions.queryKey,
            (c) =>
              c && {
                ...c,
                pages: c.pages.map((page, i) =>
                  i ? page : { ...page, items: [product, ...page.items] },
                ),
              },
          );
        useSwipeStore.getState().restoreCard(p.feed, undone.productId);
      }
      toast('직전 카드를 되돌렸어요');
    } catch (err) {
      if (!isMock) await real.handleConflict(err);
      if (sw.seq === p.seq && sw.pending?.seq === p.seq && scopeRef.current.mounted)
        toast('되돌리기에 실패했어요', { type: 'danger' });
    } finally {
      if (sw.undoing === p.seq) sw.undoing = -1;
    }
  };

  const onDislikeClick = () => {
    if (
      !cur ||
      overlay !== 'none' ||
      scopeRef.current.busy ||
      ovRef.current.closing ||
      (isMock && useSwipeStore.getState().dismissedIdsByFeed[feed].includes(cur.id))
    )
      return;
    setTipOpen(false);
    const { current, hide } = useToastStore.getState();
    if (current) hide(current.id);
    setDislikeTarget(cur);
    setDislikeOpen(true);
  };

  const onDislikeSubmit = (reason: DislikeReason, semanticIds?: string[]) => {
    if (!dislikeTarget) return;
    const targetCard = dislikeTarget;
    setDislikeOpen(false);
    const { id: productId, cardToken } = targetCard;
    const { dismissedIdsByFeed, ownerUserId, skipStreak } = useSwipeStore.getState();
    if (isMock && dismissedIdsByFeed[feed].includes(productId)) return;
    resetPending();
    const { seq } = swRef.current;
    s.swipe({ productId, direction: 'dislike', feed, seq, reason, semanticIds }, !isMock);
    if (isMock) s.dismissCard(feed, productId);
    else real.popCard(productId);
    toast(`${DISLIKE_REASON_LABEL[reason]}를 반영했어요`, { duration: DISLIKE_TOAST_MS });
    const req = isMock
      ? svc.submitHomeDislikeFeedback({ productId, cardToken, reason, semanticIds })
      : real.submitDislike(targetCard, reason, semanticIds);
    void req.catch(async (err) => {
      if (!isMock) {
        const outcome = await real.handleConflict(err);
        if (outcome === 'exhausted') return;
        if (outcome === 'error') real.prependCard(targetCard);
      }
      // 그 사이 다른 스와이프가 있었으면 이어진 넘기기 횟수를 덮어쓰지 않음
      const prevSkip = swRef.current.seq === seq ? skipStreak : undefined;
      if (
        s.revertFailedSwipe(
          feed,
          productId,
          'dislike',
          false,
          ownerUserId,
          seq,
          prevSkip,
          !isMock,
        ) &&
        scopeRef.current.mounted
      )
        toast('반영에 실패했어요. 다시 시도해 주세요', { type: 'danger' });
    });
  };

  const onWish = () => {
    if (!cur) return;
    const { id, isWished } = cur;
    const next = !isWished;
    const e = wishMap.current.get(id) ?? { chain: Promise.resolve(), seq: 0, ok: isWished };
    const seq = ++e.seq;
    wishMap.current.set(id, e);
    patchHomeWishlistCache(qc, id, next);
    if (!isMock) real.patchDeckWish(id, next);
    toast(next ? '찜한 상품에 담았어요' : '찜을 해제했어요');
    e.chain = e.chain.then(async () => {
      try {
        if (isMock) await svc.toggleHomeWishlist(id, next);
        else await real.toggleWish(id, next);
        e.ok = next;
      } catch {
        if (e.seq !== seq) return;
        patchHomeWishlistCache(qc, id, e.ok);
        if (!isMock) real.patchDeckWish(id, e.ok);
        if (scopeRef.current.mounted) toast('찜 상태를 바꾸지 못했어요', { type: 'danger' });
      }
    });
  };

  const addToCart = (id: string, imageUrl: string | null, skuId?: string) => {
    void svc
      .addHomeProductToCart(id, skuId)
      .then(({ cartCount }) => {
        const c = useCartStore.getState();
        c.setCount(typeof cartCount === 'number' ? cartCount : c.count + 1);
        s.addCartItem(id, imageUrl);
        void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
        toast('장바구니에 담았어요', { type: 'positive' });
      })
      .catch(() => toast('장바구니에 담지 못했어요', { type: 'danger' }));
  };

  const onOverlayAction = (action: OverlayAction) => {
    if (action === 'goToTaste') {
      const go = () =>
        changeScope({ feed: 'taste', categoryId: null }).then((ok) => {
          if (ok && ovRef.current.current === 'tasteUnlocked') {
            const needCoach = isMock
              ? !coachmarkSeen.taste
              : real.hasClaim('TASTE_TAB_COACHMARK') || !coachmarkSeen.taste;
            closeOverlay(needCoach ? 'tasteCoachmark' : null);
          }
        });
      void (isMock ? go() : real.finishGuide('FIRST_UNLOCK_MODAL', 'COMPLETED').then(go));
    } else if (action === 'later') {
      if (!isMock) void real.finishGuide('FIRST_UNLOCK_MODAL', 'LATER');
      closeOverlay();
    } else {
      const isOnb = action === 'finishOnboarding' || action === 'skipOnboarding';
      s.markCoachmarkSeen(isOnb ? 'swipe' : 'taste');
      if (!isMock) {
        void real.finishGuide(
          isOnb ? 'HOME_INTRO' : 'TASTE_TAB_COACHMARK',
          action === 'skipOnboarding' ? 'SKIPPED' : 'COMPLETED',
        );
      }
      closeOverlay();
    }
  };

  const helpDisabled = isLoading || !cur || dislikeOpen || isList;
  const onHelp = () => {
    if (helpDisabled || overlay !== 'none') return;
    setTipOpen(false);
    if (ovRef.current.closing) return void (ovRef.current.queued ??= 'onboarding');
    setOverlay('onboarding');
  };

  const canUndo =
    lastSwipe !== null &&
    undoTarget?.product.id === lastSwipe.productId &&
    undoTarget.scopeKey === scopeKey &&
    (isMock ? dismissed.includes(lastSwipe.productId) : true);
  const showErr =
    !cur && (isMock ? q.isError || q.isFetchNextPageError : session.isError || real.error);
  const emptyKind = isMock
    ? !all.length
      ? 'idle'
      : allowed.length
        ? 'done'
        : 'excluded'
    : real.exhausted
      ? 'done'
      : 'idle';
  const [pose, title, desc, label] = EMPTY[showErr ? 'error' : emptyKind];
  const retryErr = () => {
    if (isMock) return void (q.isFetchNextPageError ? fetchNextPage() : q.refetch());
    void (session.isError ? session.refetch() : real.retry());
  };
  const emptyAct = label
    ? {
        label,
        onClick: () =>
          showErr
            ? retryErr()
            : void changeScope({ restart: true }).then((ok) => {
                if (!ok) return;
                resetPending();
                s.clearDismissed(feed);
                setAnchors(NO_ANCHOR);
                if (isMock) void qc.invalidateQueries({ queryKey: queryKeys.products.all });
              }),
      }
    : undefined;

  const showCardSkeleton =
    isLoading || (!cur && (isMock ? q.isFetchingNextPage || needMore : real.loading));
  const isExhausted =
    feed === 'taste' &&
    !cur &&
    !showErr &&
    !showCardSkeleton &&
    emptyKind !== 'excluded' &&
    (isMock ? q.data?.pages.at(-1)?.exhausted === true : real.exhausted) &&
    session.data?.mode === 'PERSONAL' &&
    !session.data.stagedSafety;
  if (endPreview || isExhausted) {
    const items =
      endPreview === 'end'
        ? all.map((i) => ({ productId: i.id, imageUrl: i.images[0] ?? null }))
        : s.cartItems;
    return (
      <HomeEndScreen
        preview={endPreview}
        thumbnails={items.flatMap(({ productId, imageUrl }) =>
          imageUrl ? [{ productId, imageUrl }] : [],
        )}
        onGoHome={() =>
          void changeScope({ feed: 'popular', categoryId: null, view: 'CARD' }).then(
            (ok) => ok && endPreview && setParams({}, { replace: true }),
          )
        }
      />
    );
  }

  return (
    <Page>
      <HomeHeader
        wishlistCount={wishCount}
        lockTooltipOpen={tipOpen}
        helpDisabled={helpDisabled}
        tasteTabRef={setRef('taste')}
        isList={isList}
        categories={categories.data ?? ALL_CATEGORY}
        categoryOpen={categoryOpen}
        onHelpClick={onHelp}
        onFeedSelect={onFeedSelect}
        onViewToggle={(bottom) => void onViewToggle(bottom)}
        onCategoryOpenChange={onCategoryOpenChange}
        onCategorySelect={onCategorySelect}
      />
      <main>
        {isList ? (
          mock !== 'loading' &&
          session.data &&
          // 카드로 나갈 때 세션이 주소보다 먼저 바뀌어도 떠 있던 목록은 유지
          (session.data.view === 'LIST' || gridRef.current) &&
          isSameScope(session.data, scope) ? (
            <HomeListView
              session={session.data}
              anchorProductId={anchors.list}
              gridRef={gridRef}
              onAnchorLost={() => setAnchors((a) => ({ ...a, list: null }))}
              onCartAdd={(p) => addToCart(p.productId, p.imageUrl)}
            />
          ) : session.isError || syncFailed === syncKey ? (
            <EmptyState
              pose="surprised"
              title={HOME_LIST_ERROR_COPY.title}
              description={HOME_LIST_ERROR_COPY.description}
              action={{
                label: HOME_LIST_ERROR_COPY.action,
                // 실패 표시를 지우면 위 동기화 effect가 다시 요청함
                onClick: () => (session.isError ? void session.refetch() : setSyncFailed('')),
              }}
            />
          ) : (
            <HomeListSkeleton />
          )
        ) : showCardSkeleton ? (
          <SwipeCardSkeleton />
        ) : cur ? (
          <SwipeCardDeck
            key={`${feed}:${deckReset}`}
            product={cur}
            hasNextCard={cards.length > 1 || (isMock ? q.hasNextPage : real.hasMore)}
            canUndo={canUndo}
            highlightActions={overlay === 'onboarding'}
            gestureDisabled={overlay !== 'none' || dislikeOpen || categoryOpen || switching}
            setTargetRef={setRef}
            onSwipeCommit={onSwipeCommit}
            onUndoClick={() => void onUndo()}
            onDislikeClick={onDislikeClick}
            onWishToggle={onWish}
            onCartAdd={() => !cur.soldOut && addToCart(cur.id, cur.images[0] ?? null, cur.skuId)}
          />
        ) : (
          <div className="empty">
            <EmptyState pose={pose} title={title} description={desc} action={emptyAct} />
          </div>
        )}
      </main>
      <DislikeReasonSheet
        open={dislikeOpen}
        ingredients={dislikeTarget?.ingredients ?? []}
        onClose={() => setDislikeOpen(false)}
        onSubmit={onDislikeSubmit}
      />
      <HomeOverlays
        overlay={overlay}
        elRefs={elRefs}
        onAction={onOverlayAction}
        onAfterClose={onOverlayClosed}
      />
    </Page>
  );
}
