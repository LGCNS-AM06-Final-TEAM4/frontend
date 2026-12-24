import { infiniteQueryOptions } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import type { SwipeDirection, SwipeFeed } from '@/stores/useSwipeStore';

export type ApiSwipeDirection = 'LEFT' | 'RIGHT' | 'UP';

export interface HomeCardDto {
  productId?: string | number;
  skuId?: string | number;
  cardToken?: string;
  brand?: string;
  name?: string;
  category?: string;
  rating?: number | null;
  reviewCount?: number | null;
  /** API 명세서 v1.1: price = 정가, discountPrice = 판매가 */
  price?: number;
  discountPrice?: number | null;
  discountRate?: number | null;
  imageUrls?: unknown[];
  rankLabel?: string;
  rankText?: string;
  wished?: boolean;
  soldOut?: boolean;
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
  rankBadge?: { label: string; rank: string };
  isWished: boolean;
  soldOut: boolean;
}

export interface HomeFeedParams {
  feed: SwipeFeed;
  category: string;
  cursor?: string | null;
}

export interface HomeFeedPage {
  items: HomeSwipeProduct[];
  wishlistCount: number;
  nextCursor: string | null;
  exhausted: boolean;
}

export interface HomeSwipeAdapter {
  fetchCards: (params: HomeFeedParams) => Promise<HomeFeedPage>;
  submitSwipe: (payload: {
    productId: string;
    direction: ApiSwipeDirection;
    cardToken?: string;
  }) => Promise<{ pendingActionId: string }>;
  undoSwipe: (payload: { pendingActionId: string; productId: string }) => Promise<void>;
  toggleWishlist: (productId: string, nextWished: boolean) => Promise<void>;
  addToCart: (productId: string, skuId?: string) => Promise<{ cartCount?: number }>;
}

export const SWIPE_DIRECTION_TO_API: Record<SwipeDirection, ApiSwipeDirection> = {
  like: 'RIGHT',
  dislike: 'LEFT',
  skip: 'UP',
};

const toPositiveNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;

const toNonNegativeNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;

/** API v1.1 카드 DTO 파서: 필수 필드(productId, name, price)가 없으면 목록에서 제외한다. */
export const parseHomeCard = (dto: HomeCardDto): HomeSwipeProduct | null => {
  if (!dto || typeof dto !== 'object') return null;

  const id =
    typeof dto.productId === 'string' || typeof dto.productId === 'number'
      ? String(dto.productId).trim()
      : '';
  const name = typeof dto.name === 'string' ? dto.name.trim() : '';
  const listPrice = toPositiveNumber(dto.price);
  if (!id || !name || listPrice === null) return null;

  const discounted = toPositiveNumber(dto.discountPrice);
  const salePrice = discounted !== null && discounted <= listPrice ? discounted : listPrice;
  const computedRate =
    listPrice > salePrice ? Math.round(((listPrice - salePrice) / listPrice) * 100) : 0;

  const images = Array.isArray(dto.imageUrls)
    ? dto.imageUrls.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
    : [];

  return {
    id,
    skuId:
      typeof dto.skuId === 'string' || typeof dto.skuId === 'number'
        ? String(dto.skuId).trim() || undefined
        : undefined,
    cardToken: typeof dto.cardToken === 'string' ? dto.cardToken.trim() || undefined : undefined,
    brand: typeof dto.brand === 'string' ? dto.brand.trim() : '',
    name,
    category: typeof dto.category === 'string' ? dto.category.trim() : '',
    rating: toPositiveNumber(dto.rating),
    reviewCount: toNonNegativeNumber(dto.reviewCount),
    price: salePrice,
    originalPrice: listPrice,
    discountRate: toNonNegativeNumber(dto.discountRate) ?? computedRate,
    images,
    rankBadge:
      typeof dto.rankLabel === 'string' &&
      dto.rankLabel.trim() &&
      typeof dto.rankText === 'string' &&
      dto.rankText.trim()
        ? { label: dto.rankLabel.trim(), rank: dto.rankText.trim() }
        : undefined,
    isWished: Boolean(dto.wished),
    soldOut: Boolean(dto.soldOut),
  };
};

// 실통신(#42 2.9.20) 연결 전 프로덕션 환경에서는 샘플 이미지 없이 빈 상태를 안전하게 반환한다.
const emptyProductionAdapter: HomeSwipeAdapter = {
  fetchCards: async () => ({
    items: [],
    wishlistCount: 0,
    nextCursor: null,
    exhausted: true,
  }),
  submitSwipe: async ({ productId }) => ({ pendingActionId: `noop-${productId}` }),
  undoSwipe: async () => undefined,
  toggleWishlist: async () => undefined,
  addToCart: async () => ({}),
};

const getHomeSwipeAdapter = async (): Promise<HomeSwipeAdapter> => {
  if (import.meta.env.DEV) {
    const { mockHomeSwipeAdapter } = await import('./homeSwipeMock');
    return mockHomeSwipeAdapter;
  }
  return emptyProductionAdapter;
};

export const homeSwipeQueries = {
  feed: (params: Pick<HomeFeedParams, 'feed' | 'category'>) =>
    infiniteQueryOptions({
      queryKey: queryKeys.products.list({ feed: params.feed, category: params.category }),
      initialPageParam: null as string | null,
      queryFn: async ({ pageParam }) => {
        const adapter = await getHomeSwipeAdapter();
        return adapter.fetchCards({ ...params, cursor: pageParam });
      },
      getNextPageParam: (lastPage) => (lastPage.exhausted ? undefined : lastPage.nextCursor),
      staleTime: 1000 * 60,
    }),
};

export const submitHomeSwipe = async (payload: {
  productId: string;
  direction: SwipeDirection;
  cardToken?: string;
}) => {
  const adapter = await getHomeSwipeAdapter();
  return adapter.submitSwipe({
    productId: payload.productId,
    direction: SWIPE_DIRECTION_TO_API[payload.direction],
    cardToken: payload.cardToken,
  });
};

export const undoHomeSwipe = async (payload: { pendingActionId: string; productId: string }) => {
  const adapter = await getHomeSwipeAdapter();
  return adapter.undoSwipe(payload);
};

export const toggleHomeWishlist = async (productId: string, nextWished: boolean) => {
  const adapter = await getHomeSwipeAdapter();
  return adapter.toggleWishlist(productId, nextWished);
};

export const addHomeProductToCart = async (productId: string, skuId?: string) => {
  const adapter = await getHomeSwipeAdapter();
  return adapter.addToCart(productId, skuId);
};
