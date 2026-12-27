import { infiniteQueryOptions } from '@tanstack/react-query';
import { DISLIKE_REASON_LABEL } from '@/constants/homeDislike';
import { queryKeys } from '@/lib/queryKeys';
import type { DislikeReason, SwipeDirection, SwipeFeed } from '@/stores/useSwipeStore';

export interface HomeSwipeIngredient {
  semanticId: string;
  name: string;
}

export interface HomeSwipeProduct {
  id: string;
  skuId?: string;
  cardToken?: string;
  brand: string;
  name: string;
  category: string;
  rating: number | null;
  reviewCount: number | null;
  price: number;
  originalPrice: number;
  discountRate: number;
  images: string[];
  ingredients?: HomeSwipeIngredient[];
  rankBadge?: { label: string; rank: string };
  isWished: boolean;
  soldOut: boolean;
}

export type HomeFeedParams = { feed: SwipeFeed; category: string; cursor?: string | null };
export type HomeFeedPage = {
  items: HomeSwipeProduct[];
  wishlistCount: number;
  nextCursor: string | null;
  exhausted: boolean;
};

const loadMock = async () =>
  import.meta.env.DEV ? (await import('./homeSwipeMock')).mockHomeSwipe : null;

export const homeSwipeQueries = {
  feed: (params: Pick<HomeFeedParams, 'feed' | 'category'>) =>
    infiniteQueryOptions({
      queryKey: queryKeys.products.list({ feed: params.feed, category: params.category }),
      initialPageParam: null as string | null,
      queryFn: async ({ pageParam }): Promise<HomeFeedPage> =>
        (await loadMock())?.fetchCards({ ...params, cursor: pageParam }) ?? {
          items: [],
          wishlistCount: 0,
          nextCursor: null,
          exhausted: true,
        },
      getNextPageParam: (p) => (p.exhausted ? undefined : p.nextCursor),
      staleTime: 60_000,
    }),
};

export const submitHomeSwipe = async (p: {
  productId: string;
  direction: SwipeDirection;
  cardToken?: string;
}) => (await loadMock())?.submitSwipe(p) ?? { pendingActionId: `noop-${p.productId}` };

export const submitHomeDislikeFeedback = async (p: {
  productId: string;
  cardToken?: string;
  reason: DislikeReason;
  semanticIds?: string[];
}): Promise<{ accepted: boolean; reasonLabel: string }> =>
  (await loadMock())?.submitDislikeFeedback(p) ?? {
    accepted: true,
    reasonLabel: DISLIKE_REASON_LABEL[p.reason],
  };

export const undoHomeSwipe = async (p: { pendingActionId: string; productId: string }) =>
  void (await (await loadMock())?.undoSwipe(p));

export const toggleHomeWishlist = async (id: string, next: boolean) =>
  void (await (await loadMock())?.toggleWishlist(id, next));

export const addHomeProductToCart = async (
  id: string,
  skuId?: string,
): Promise<{ cartCount?: number }> => (await loadMock())?.addToCart(id, skuId) ?? {};
