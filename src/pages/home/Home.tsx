import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import EmptyState from '@/components/EmptyState';
import { toast } from '@/components/Toast';
import { queryKeys } from '@/lib/queryKeys';
import {
  addHomeProductToCart,
  homeSwipeQueries,
  submitHomeSwipe,
  toggleHomeWishlist,
  undoHomeSwipe,
  type HomeFeedPage,
  type HomeSwipeProduct,
} from '@/services/homeSwipeService';
import { useCartStore } from '@/stores/useCartStore';
import {
  useSwipeStore,
  type SwipeDirection,
  type SwipeFeed,
  type SwipeRecord,
} from '@/stores/useSwipeStore';
import { useToastStore } from '@/stores/useToastStore';
import HomeCoachmarkTour from './components/HomeCoachmarkTour';
import HomeHeader from './components/HomeHeader';
import SwipeCardDeck from './components/SwipeCardDeck';
import SwipeCardSkeleton from './components/SwipeCardSkeleton';
import { TasteCoachmarkOverlay, TasteUnlockedModal } from './components/TasteUnlockOverlay';
import * as S from './Home.styles';

const LOCK_TOOLTIP_MS = 3000;
// 하단 CardActions(56px + 카드 하단/여백) 위에 토스트가 겹치지 않게 오프셋 확보(H-01d)
const HOME_TOAST_EXTRA_OFFSET_PX = 96;
const PREFETCH_REMAINING_THRESHOLD = 2;

type ActiveOverlay = 'none' | 'onboarding' | 'tasteUnlocked' | 'tasteCoachmark';

export default function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const feed = useSwipeStore((s) => s.feed);
  const category = useSwipeStore((s) => s.category);
  const likeCount = useSwipeStore((s) => s.likeCount);
  const tasteUnlocked = useSwipeStore((s) => s.tasteUnlocked);
  const lastSwipe = useSwipeStore((s) => s.lastSwipe);
  const dismissedIds = useSwipeStore((s) => s.dismissedIdsByFeed[s.feed]);
  const swipeCoachmarkSeen = useSwipeStore((s) => s.coachmarkSeen.swipe);
  const tasteCoachmarkSeen = useSwipeStore((s) => s.coachmarkSeen.taste);
  const setFeed = useSwipeStore((s) => s.setFeed);
  const setCategory = useSwipeStore((s) => s.setCategory);
  const recordSwipe = useSwipeStore((s) => s.swipe);
  const undoSwipe = useSwipeStore((s) => s.undo);
  const dismissCard = useSwipeStore((s) => s.dismissCard);
  const restoreCard = useSwipeStore((s) => s.restoreCard);
  const clearDismissed = useSwipeStore((s) => s.clearDismissed);
  const markCoachmarkSeen = useSwipeStore((s) => s.markCoachmarkSeen);

  const [lockTooltipOpen, setLockTooltipOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>('none');

  const pendingActionIdRef = useRef<string | null>(null);
  const swipeSeqRef = useRef(0);
  const undoingRef = useRef(false);
  const wishQueueRef = useRef<Record<string, Promise<void>>>({});
  const wishSeqRef = useRef<Record<string, number>>({});
  const confirmedWishRef = useRef<Record<string, boolean>>({});
  const lockTimerRef = useRef<number | null>(null);
  const coachmarkTimerRef = useRef<number | null>(null);
  const tasteTabRef = useRef<HTMLButtonElement>(null);
  const wishButtonRef = useRef<HTMLButtonElement>(null);
  const undoButtonRef = useRef<HTMLButtonElement>(null);
  const dislikeButtonRef = useRef<HTMLButtonElement>(null);

  const isForcedLoading = import.meta.env.DEV && searchParams.get('mock') === 'loading';

  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useInfiniteQuery(homeSwipeQueries.feed({ feed, category }));
  const isLoading = isForcedLoading || isPending;

  useEffect(() => {
    const setExtraBottomInset = useToastStore.getState().setExtraBottomInset;
    setExtraBottomInset(HOME_TOAST_EXTRA_OFFSET_PX);
    return () => {
      setExtraBottomInset(0);
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      if (coachmarkTimerRef.current !== null) window.clearTimeout(coachmarkTimerRef.current);
    };
  }, []);

  const allItems = useMemo(() => {
    const seen = new Set<string>();
    const list: HomeSwipeProduct[] = [];
    for (const page of data?.pages ?? []) {
      for (const item of page.items) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        list.push(item);
      }
    }
    return list;
  }, [data?.pages]);

  useEffect(() => {
    for (const item of allItems) {
      if (!(item.id in confirmedWishRef.current)) {
        confirmedWishRef.current[item.id] = item.isWished;
      }
    }
  }, [allItems]);

  const visibleCards = useMemo(() => {
    if (dismissedIds.length === 0) return allItems;
    const dismissedSet = new Set(dismissedIds);
    return allItems.filter((item) => !dismissedSet.has(item.id));
  }, [allItems, dismissedIds]);

  // 남은 카드가 적고 다음 페이지가 남아 있으면 미리 이어받아 조기 소진을 방지
  useEffect(() => {
    if (isLoading || isFetchingNextPage || !hasNextPage) return;
    if (visibleCards.length <= PREFETCH_REMAINING_THRESHOLD) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, visibleCards.length]);

  const currentProduct = visibleCards[0] ?? null;
  const hasNextCard = visibleCards.length > 1 || hasNextPage;
  const wishlistCount = data?.pages[data.pages.length - 1]?.wishlistCount ?? 0;
  const currentWished = currentProduct?.isWished ?? false;

  // 첫 진입 시 카드가 준비되면 3단계 코치마크 1회 노출
  useEffect(() => {
    if (isLoading || !currentProduct || swipeCoachmarkSeen || activeOverlay !== 'none') return;
    setActiveOverlay('onboarding');
  }, [activeOverlay, currentProduct, isLoading, swipeCoachmarkSeen]);

  const showLockTooltip = useCallback(() => {
    setLockTooltipOpen(true);
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      setLockTooltipOpen(false);
      lockTimerRef.current = null;
    }, LOCK_TOOLTIP_MS);
  }, []);

  const handleFeedSelect = (nextFeed: SwipeFeed) => {
    if (nextFeed === 'taste' && !tasteUnlocked) {
      showLockTooltip();
      return;
    }
    if (nextFeed === feed) return;
    setLockTooltipOpen(false);
    swipeSeqRef.current += 1;
    pendingActionIdRef.current = null;

    if (nextFeed === 'taste' && category !== '전체') {
      setCategory('전체');
      toast('전체 카테고리에서 내 취향을 보여드려요');
    }
    setFeed(nextFeed);
  };

  const handleSwipeCommit = useCallback(
    (direction: SwipeDirection) => {
      if (!currentProduct) return;

      setLockTooltipOpen(false);
      const seq = ++swipeSeqRef.current;
      pendingActionIdRef.current = null;
      const record: SwipeRecord = { productId: currentProduct.id, direction };
      // 해금 판정과 최초 1회 해금 모달 트리거는 스토어 단일 경로에서만 처리
      const { unlockedNow, showSkipNotice } = recordSwipe(record);
      dismissCard(feed, currentProduct.id);

      void submitHomeSwipe({
        productId: currentProduct.id,
        direction,
        cardToken: currentProduct.cardToken,
      })
        .then(({ pendingActionId }) => {
          if (swipeSeqRef.current !== seq) return;
          pendingActionIdRef.current = pendingActionId;
        })
        .catch(() => {
          if (swipeSeqRef.current !== seq) return;
          pendingActionIdRef.current = null;
        });

      if (showSkipNotice) {
        toast('넘긴 카드는 취향에 반영되지 않아요');
      }

      if (unlockedNow) {
        setActiveOverlay('tasteUnlocked');
      }
    },
    [currentProduct, dismissCard, feed, recordSwipe],
  );

  const handleUndoClick = useCallback(async () => {
    if (!lastSwipe || undoingRef.current) return;
    undoingRef.current = true;
    const pendingActionId = pendingActionIdRef.current ?? `pending-${lastSwipe.productId}`;
    swipeSeqRef.current += 1;
    try {
      await undoHomeSwipe({ pendingActionId, productId: lastSwipe.productId });
      const undone = undoSwipe();
      if (!undone) return;
      pendingActionIdRef.current = null;
      restoreCard(feed, undone.productId);
      toast('직전 카드를 되돌렸어요');
    } catch {
      toast('되돌리기에 실패했어요', { type: 'danger' });
    } finally {
      undoingRef.current = false;
    }
  }, [feed, lastSwipe, restoreCard, undoSwipe]);

  const updateWishlistCache = useCallback(
    (productId: string, nextWished: boolean) => {
      queryClient.setQueriesData<InfiniteData<HomeFeedPage>>(
        { queryKey: queryKeys.products.all },
        (cached) => {
          if (!cached || !Array.isArray(cached.pages)) return cached;
          let changed = false;
          const pages = cached.pages.map((page) => {
            const target = page.items.find((item) => item.id === productId);
            if (!target || target.isWished === nextWished) return page;
            changed = true;
            return {
              ...page,
              items: page.items.map((item) =>
                item.id === productId ? { ...item, isWished: nextWished } : item,
              ),
            };
          });
          if (!changed) return cached;
          const delta = nextWished ? 1 : -1;
          return {
            ...cached,
            pages: pages.map((page) => ({
              ...page,
              wishlistCount: Math.max(0, page.wishlistCount + delta),
            })),
          };
        },
      );
    },
    [queryClient],
  );

  const handleWishToggle = useCallback(() => {
    if (!currentProduct) return;
    const productId = currentProduct.id;
    const nextWished = !currentProduct.isWished;
    if (!(productId in confirmedWishRef.current)) {
      confirmedWishRef.current[productId] = currentProduct.isWished;
    }

    const seq = (wishSeqRef.current[productId] ?? 0) + 1;
    wishSeqRef.current[productId] = seq;

    updateWishlistCache(productId, nextWished);
    toast(nextWished ? '찜한 상품에 담았어요' : '찜을 해제했어요');

    const prevChain = wishQueueRef.current[productId] ?? Promise.resolve();
    wishQueueRef.current[productId] = prevChain.then(async () => {
      try {
        await toggleHomeWishlist(productId, nextWished);
        confirmedWishRef.current[productId] = nextWished;
      } catch {
        if (wishSeqRef.current[productId] !== seq) return;
        updateWishlistCache(productId, confirmedWishRef.current[productId]);
        toast('찜 상태를 바꾸지 못했어요', { type: 'danger' });
      }
    });
  }, [currentProduct, updateWishlistCache]);

  const handleCartAdd = useCallback(() => {
    if (!currentProduct || currentProduct.soldOut) return;
    useCartStore.getState().setCount(useCartStore.getState().count + 1);
    toast('장바구니에 담았어요', { type: 'positive' });

    void addHomeProductToCart(currentProduct.id, currentProduct.skuId)
      .then(({ cartCount }) => {
        if (typeof cartCount === 'number') {
          useCartStore.getState().setCount(cartCount);
        }
      })
      .catch(() => {
        useCartStore.getState().setCount(Math.max(0, useCartStore.getState().count - 1));
        toast('장바구니에 담지 못했어요', { type: 'danger' });
      });
  }, [currentProduct]);

  const handleGoToTasteFromModal = () => {
    setActiveOverlay('none');
    pendingActionIdRef.current = null;
    if (category !== '전체') setCategory('전체');
    setFeed('taste');
    if (!tasteCoachmarkSeen) {
      // TasteUnlockedModal 닫힘 시 useBackToClose의 history.back()과 겹치지 않게 한 틱 뒤에 노출
      if (coachmarkTimerRef.current !== null) window.clearTimeout(coachmarkTimerRef.current);
      coachmarkTimerRef.current = window.setTimeout(() => {
        coachmarkTimerRef.current = null;
        setActiveOverlay('tasteCoachmark');
      }, 60);
    }
  };

  const handleCloseTasteCoachmark = () => {
    markCoachmarkSeen('taste');
    setActiveOverlay('none');
  };

  const handleFinishOnboarding = () => {
    markCoachmarkSeen('swipe');
    setActiveOverlay('none');
  };

  const canUndo = lastSwipe !== null && dismissedIds.includes(lastSwipe.productId);
  const showSkeleton = isLoading || (!currentProduct && isFetchingNextPage);

  return (
    <S.Page>
      <HomeHeader
        feed={feed}
        category={category}
        wishlistCount={wishlistCount}
        tasteUnlocked={tasteUnlocked}
        likeCount={likeCount}
        lockTooltipOpen={lockTooltipOpen}
        tasteTabRef={tasteTabRef}
        onSearchClick={() => navigate('/search')}
        onWishlistClick={() => navigate('/my/wishlist')}
        onCategoryClick={() => toast('카테고리 필터는 곧 지원돼요')}
        onFeedSelect={handleFeedSelect}
        onViewToggleClick={() => toast('리스트 보기는 곧 지원돼요')}
      />

      <S.Content>
        {showSkeleton ? (
          <SwipeCardSkeleton />
        ) : isError ? (
          <S.EmptyCardWrap>
            <EmptyState
              pose="surprised"
              title="추천 상품을 불러오지 못했어요"
              description="잠시 후 다시 시도해 주세요"
              action={{
                label: '다시 시도',
                onClick: () => {
                  void refetch();
                },
              }}
            />
          </S.EmptyCardWrap>
        ) : currentProduct ? (
          <SwipeCardDeck
            product={currentProduct}
            hasNextCard={hasNextCard}
            isWished={currentWished}
            canUndo={canUndo}
            highlightActions={activeOverlay === 'onboarding'}
            gestureDisabled={activeOverlay !== 'none'}
            wishButtonRef={wishButtonRef}
            undoButtonRef={undoButtonRef}
            dislikeButtonRef={dislikeButtonRef}
            onSwipeCommit={handleSwipeCommit}
            onUndoClick={() => {
              void handleUndoClick();
            }}
            onDislikeClick={() => toast('싫어요 사유 선택은 준비 중이에요')}
            onWishToggle={handleWishToggle}
            onCartAdd={handleCartAdd}
            onProductOpen={(productId) => navigate(`/product/${productId}`)}
          />
        ) : (
          <S.EmptyCardWrap>
            <EmptyState
              pose="sleep"
              title={
                allItems.length > 0 ? '준비된 상품을 모두 봤어요' : '추천 상품을 준비 중이에요'
              }
              description={
                allItems.length > 0
                  ? '다시 불러오면 처음부터 탐색할 수 있어요'
                  : '곧 취향에 맞는 상품을 만나보실 수 있어요'
              }
              action={
                allItems.length > 0
                  ? {
                      label: '다시 불러오기',
                      onClick: () => {
                        clearDismissed(feed);
                        void refetch();
                      },
                    }
                  : undefined
              }
            />
          </S.EmptyCardWrap>
        )}
      </S.Content>

      <TasteUnlockedModal
        open={activeOverlay === 'tasteUnlocked'}
        onGoToTaste={handleGoToTasteFromModal}
        onLater={() => setActiveOverlay('none')}
      />

      <TasteCoachmarkOverlay
        open={activeOverlay === 'tasteCoachmark'}
        targetRef={tasteTabRef}
        onClose={handleCloseTasteCoachmark}
      />

      <HomeCoachmarkTour
        open={activeOverlay === 'onboarding'}
        wishButtonRef={wishButtonRef}
        undoButtonRef={undoButtonRef}
        dislikeButtonRef={dislikeButtonRef}
        tasteTabRef={tasteTabRef}
        onFinish={handleFinishOnboarding}
      />
    </S.Page>
  );
}
