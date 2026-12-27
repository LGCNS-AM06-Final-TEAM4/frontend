import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import EmptyState from '@/components/EmptyState';
import { toast } from '@/components/Toast';
import { DISLIKE_REASON_LABEL, DISLIKE_TOAST_MS } from '@/constants/homeDislike';
import { queryKeys } from '@/lib/queryKeys';
import * as svc from '@/services/homeSwipeService';
import { useCartStore } from '@/stores/useCartStore';
import {
  useSwipeStore,
  type DislikeReason,
  type SwipeDirection,
  type SwipeFeed,
} from '@/stores/useSwipeStore';
import { useToastStore } from '@/stores/useToastStore';
import DislikeReasonSheet from './components/DislikeReasonSheet';
import HomeHeader from './components/HomeHeader';
import HomeOverlays, {
  type HomeOverlayKind,
  type HomeTargetKey,
  type OverlayAction,
} from './components/HomeOverlays';
import SwipeCardDeck, { SwipeCardSkeleton } from './components/SwipeCardDeck';
import { Page } from './Home.styles';

type PendingSwipe = { seq: number; productId: string; feed: SwipeFeed; promise: Promise<string> };
type NextOv = Exclude<HomeOverlayKind, 'none'>;
const EMPTY = {
  error: ['surprised', '추천 상품을 불러오지 못했어요', '잠시 후 다시 시도해 주세요', '다시 시도'],
  done: [
    'sleep',
    '준비된 상품을 모두 봤어요',
    '다시 불러오면 처음부터 탐색할 수 있어요',
    '다시 불러오기',
  ],
  excluded: [
    'sleep',
    '제외한 재료를 빼면 볼 수 있는 상품이 없어요',
    '제외 설정을 초기화하면 다시 볼 수 있어요',
    '제외 설정 초기화',
  ],
  idle: ['sleep', '추천 상품을 준비 중이에요', '곧 취향에 맞는 상품을 만나보실 수 있어요', ''],
} as const;

const patchWishlist = (qc: QueryClient, id: string, next: boolean) =>
  qc.setQueriesData<InfiniteData<svc.HomeFeedPage>>({ queryKey: queryKeys.products.all }, (c) => {
    if (
      !Array.isArray(c?.pages) ||
      !c.pages.some(
        (p) => Array.isArray(p?.items) && p.items.some((i) => i.id === id && i.isWished !== next),
      )
    )
      return c;
    const d = next ? 1 : -1;
    return {
      ...c,
      pages: c.pages.map((p) => ({
        ...p,
        wishlistCount: Math.max(0, p.wishlistCount + d),
        items: p.items.map((i) => (i.id === id ? { ...i, isWished: next } : i)),
      })),
    };
  });

export default function Home() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const s = useSwipeStore();
  const { feed, category, tasteUnlocked: unlocked, lastSwipe, coachmarkSeen } = s;
  const { dislikedReasonsByProduct, excludedSemanticIds } = s;
  const dismissed = s.dismissedIdsByFeed[feed];

  const [tipOpen, setTipOpen] = useState(false);
  const [overlay, setOverlay] = useState<HomeOverlayKind>('none');
  const [undoTarget, setUndoTarget] = useState<{ productId: string; feed: SwipeFeed } | null>(null);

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

  const q = useInfiniteQuery(svc.homeSwipeQueries.feed({ feed, category }));
  const { fetchNextPage } = q;
  const isLoading = (import.meta.env.DEV && params.get('mock') === 'loading') || q.isPending;

  useLayoutEffect(() => {
    ovRef.current.current = overlay;
  }, [overlay]);

  useEffect(() => {
    const [sw, ov] = [swRef.current, ovRef.current];
    useToastStore.getState().setExtraBottomInset(96);
    return () => {
      useToastStore.getState().setExtraBottomInset(0);
      sw.seq += 1;
      sw.pending = null;
      ov.current = 'none';
      ov.closing = false;
      ov.queued = null;
      clearTimeout(ov.tipTimer);
    };
  }, []);

  const all = [
    ...new Map((q.data?.pages ?? []).flatMap((p) => p.items).map((i) => [i.id, i])).values(),
  ];
  const dis = dismissed.length ? new Set(dismissed) : null;
  const allowed = all.filter(
    (i) =>
      dislikedReasonsByProduct[i.id]?.reason !== 'CANNOT_EAT' &&
      !i.ingredients?.some((v) => excludedSemanticIds.includes(v.semanticId)),
  );
  const cards = dis ? allowed.filter((i) => !dis.has(i.id)) : allowed;
  const cur = cards[0] ?? null;
  const wishCount = q.data?.pages.at(-1)?.wishlistCount ?? 0;

  const needMore =
    !isLoading &&
    q.fetchStatus === 'idle' &&
    !q.isFetchNextPageError &&
    q.hasNextPage &&
    cards.length <= 2;
  useEffect(() => {
    if (needMore) void fetchNextPage();
  }, [fetchNextPage, needMore]);

  useEffect(() => {
    if (
      !isLoading &&
      cur &&
      !coachmarkSeen.swipe &&
      overlay === 'none' &&
      !dislikeOpen &&
      !ovRef.current.closing &&
      !ovRef.current.queued
    )
      setOverlay('onboarding');
  }, [coachmarkSeen.swipe, cur, dislikeOpen, isLoading, overlay]);

  const resetPending = () => {
    swRef.current.seq += 1;
    swRef.current.pending = null;
    setUndoTarget(null);
  };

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
    setTipOpen(false);
    if (ovRef.current.queued === 'onboarding') ovRef.current.queued = null;
    resetPending();
    if (next === 'taste' && category !== '전체') {
      s.setCategory('전체');
      toast('전체 카테고리에서 내 취향을 보여드려요');
    }
    s.setFeed(next);
  };

  const onSwipeCommit = (direction: SwipeDirection) => {
    if (!cur) return;
    setTipOpen(false);
    if (ovRef.current.queued === 'onboarding') ovRef.current.queued = null;
    const seq = ++swRef.current.seq;
    const productId = cur.id;
    const ownerUserId = useSwipeStore.getState().ownerUserId;
    const { unlockedNow, showSkipNotice } = s.swipe({ productId, direction, feed, seq });
    s.dismissCard(feed, productId);
    const promise = svc
      .submitHomeSwipe({ productId, direction, cardToken: cur.cardToken })
      .then((r) => {
        if (!r.pendingActionId) throw new Error('missing');
        return r.pendingActionId;
      });
    swRef.current.pending = { seq, productId, feed, promise };
    setUndoTarget({ productId, feed });
    void promise.catch(() => {
      const store = useSwipeStore.getState();
      if (swRef.current.pending?.seq === seq) {
        swRef.current.pending = null;
        setUndoTarget(null);
      }
      const wasUnlocked = store.tasteUnlocked;
      if (!store.revertFailedSwipe(feed, productId, direction, unlockedNow, ownerUserId, seq))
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
          store.setFeed('popular');
        }
      }
      toast('반영에 실패했어요. 다시 시도해 주세요', { type: 'danger' });
    });
    if (showSkipNotice) toast('넘긴 카드는 취향에 반영되지 않아요');
    if (!unlockedNow) return;
    if (ovRef.current.current === 'onboarding') {
      s.markCoachmarkSeen('swipe');
      closeOverlay('tasteUnlocked');
    } else if (ovRef.current.closing) ovRef.current.queued = 'tasteUnlocked';
    else setOverlay('tasteUnlocked');
  };

  const onUndo = async () => {
    const sw = swRef.current;
    const p = sw.pending;
    if (!lastSwipe) return;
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
      await svc.undoHomeSwipe({ pendingActionId, productId: p.productId });
      if (sw.seq !== p.seq) return;
      const undone = useSwipeStore.getState().undo();
      if (!undone) return;
      sw.pending = null;
      setUndoTarget(null);
      useSwipeStore.getState().restoreCard(p.feed, undone.productId);
      toast('직전 카드를 되돌렸어요');
    } catch {
      if (sw.seq === p.seq && sw.pending?.seq === p.seq)
        toast('되돌리기에 실패했어요', { type: 'danger' });
    } finally {
      if (sw.undoing === p.seq) sw.undoing = -1;
    }
  };

  const onDislikeClick = () => {
    if (
      !cur ||
      overlay !== 'none' ||
      ovRef.current.closing ||
      useSwipeStore.getState().dismissedIdsByFeed[feed].includes(cur.id)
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
    setDislikeOpen(false);
    const { id: productId, cardToken } = dislikeTarget;
    const { dismissedIdsByFeed, ownerUserId } = useSwipeStore.getState();
    if (dismissedIdsByFeed[feed].includes(productId)) return;
    resetPending();
    const { seq } = swRef.current;
    s.swipe({ productId, direction: 'dislike', feed, seq, reason, semanticIds });
    s.dismissCard(feed, productId);
    toast(`${DISLIKE_REASON_LABEL[reason]}를 반영했어요`, { duration: DISLIKE_TOAST_MS });
    svc.submitHomeDislikeFeedback({ productId, cardToken, reason, semanticIds }).catch(() => {
      if (s.revertFailedSwipe(feed, productId, 'dislike', false, ownerUserId, seq))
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
    patchWishlist(qc, id, next);
    toast(next ? '찜한 상품에 담았어요' : '찜을 해제했어요');
    e.chain = e.chain.then(async () => {
      try {
        await svc.toggleHomeWishlist(id, next);
        e.ok = next;
      } catch {
        if (e.seq !== seq) return;
        patchWishlist(qc, id, e.ok);
        toast('찜 상태를 바꾸지 못했어요', { type: 'danger' });
      }
    });
  };

  const onCart = () => {
    if (!cur || cur.soldOut) return;
    void svc
      .addHomeProductToCart(cur.id, cur.skuId)
      .then(({ cartCount }) => {
        const c = useCartStore.getState();
        c.setCount(typeof cartCount === 'number' ? cartCount : c.count + 1);
        void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
        toast('장바구니에 담았어요', { type: 'positive' });
      })
      .catch(() => toast('장바구니에 담지 못했어요', { type: 'danger' }));
  };

  const onOverlayAction = (action: OverlayAction) => {
    if (action === 'goToTaste') {
      resetPending();
      closeOverlay(coachmarkSeen.taste ? null : 'tasteCoachmark');
      if (category !== '전체') s.setCategory('전체');
      s.setFeed('taste');
    } else {
      if (action !== 'later')
        s.markCoachmarkSeen(action === 'finishOnboarding' ? 'swipe' : 'taste');
      closeOverlay();
    }
  };

  const helpDisabled = isLoading || !cur || dislikeOpen;
  const onHelp = () => {
    if (helpDisabled || overlay !== 'none') return;
    setTipOpen(false);
    if (ovRef.current.closing) return void (ovRef.current.queued ??= 'onboarding');
    setOverlay('onboarding');
  };

  const canUndo =
    lastSwipe !== null &&
    undoTarget?.productId === lastSwipe.productId &&
    undoTarget.feed === feed &&
    dismissed.includes(lastSwipe.productId);
  const showErr = !cur && (q.isError || q.isFetchNextPageError);
  const emptyKind = !all.length ? 'idle' : allowed.length ? 'done' : 'excluded';
  const [pose, title, desc, label] = EMPTY[showErr ? 'error' : emptyKind];
  const emptyAct = label
    ? {
        label,
        onClick: () =>
          showErr
            ? void (q.isFetchNextPageError ? fetchNextPage() : q.refetch())
            : (resetPending(),
              emptyKind === 'excluded' && s.clearDislikes(),
              s.clearDismissed(feed),
              void q.refetch()),
      }
    : undefined;

  return (
    <Page>
      <HomeHeader
        wishlistCount={wishCount}
        lockTooltipOpen={tipOpen}
        helpDisabled={helpDisabled}
        tasteTabRef={setRef('taste')}
        onHelpClick={onHelp}
        onFeedSelect={onFeedSelect}
      />
      <main>
        {isLoading || (!cur && (q.isFetchingNextPage || needMore)) ? (
          <SwipeCardSkeleton />
        ) : cur ? (
          <SwipeCardDeck
            key={feed}
            product={cur}
            hasNextCard={cards.length > 1 || q.hasNextPage}
            canUndo={canUndo}
            highlightActions={overlay === 'onboarding'}
            gestureDisabled={overlay !== 'none' || dislikeOpen}
            setTargetRef={setRef}
            onSwipeCommit={onSwipeCommit}
            onUndoClick={() => void onUndo()}
            onDislikeClick={onDislikeClick}
            onWishToggle={onWish}
            onCartAdd={onCart}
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
