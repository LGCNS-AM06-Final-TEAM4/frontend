import { queryOptions, type InfiniteData, type QueryClient } from '@tanstack/react-query';
import { api, ApiError, queryKeys } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import type { HomeFeedPage } from '@/services/homeSwipeService';
import { USE_PRODUCT_MOCK } from '@/services/productService';

// epoch은 JSON 문자열로 오가므로 숫자로 바꾸지 않음
export interface WishState {
  epoch: string;
  wished: boolean;
  // 해제할 때 If-Match에 따옴표까지 그대로 보냄
  wishTag: string | null;
}

interface WishStatusResponse {
  epoch: string;
  items: (Omit<WishState, 'epoch'> & {
    productId: string;
    activeAddEventId: string | null;
    wishlistRevision: string | null;
  })[];
}

const toMockState = (wished: boolean): WishState => ({
  epoch: '1',
  wished,
  wishTag: wished ? '"mock-wish"' : null,
});

const getWishStatus = async (productId: string): Promise<WishState> => {
  if (USE_PRODUCT_MOCK) {
    const { mockHomeSwipe } = await import('./homeSwipeMock');
    const { items } = await mockHomeSwipe.fetchCards({
      feed: 'popular',
      categoryId: null,
      anchorProductId: productId,
    });
    return toMockState(items[0].id === productId && items[0].isWished);
  }
  const { epoch, items } = await api.get<WishStatusResponse>('/v1/wishes/status', {
    params: { productIds: productId },
  });
  const item = items.find((status) => status.productId === productId);
  return { epoch, wished: item?.wished ?? false, wishTag: item?.wishTag ?? null };
};

export const wishStatusQuery = (productId: string) =>
  queryOptions({
    queryKey: queryKeys.wishes.status(productId),
    queryFn: () => getWishStatus(productId),
    // 홈에서 바뀐 찜과 태그를 놓치지 않게 들어올 때마다 새로 받음
    staleTime: 0,
    gcTime: 0,
  });

// 홈 카드의 하트와 찜 개수를 바뀐 찜 상태에 맞춤
export const patchHomeWishlistCache = (qc: QueryClient, id: string, next: boolean) =>
  qc.setQueriesData<InfiniteData<HomeFeedPage>>({ queryKey: queryKeys.products.all }, (c) => {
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

export const toggleWish = async (productId: string, current: WishState): Promise<WishState> => {
  const wished = !current.wished;
  if (USE_PRODUCT_MOCK) {
    const { mockHomeSwipe } = await import('./homeSwipeMock');
    await mockHomeSwipe.toggleWishlist(productId, wished);
    return toMockState(wished);
  }
  const url = `/v1/wishes/${encodeURIComponent(productId)}`;
  const headers = {
    'Idempotency-Key': generateIdempotencyKey(),
    'Preference-Epoch': current.epoch,
  };
  if (wished) return api.put<WishState>(url, undefined, { headers });
  // 태그가 없으면 서버가 거절하므로 보내지 않고 재조회로 넘김
  if (!current.wishTag) throw new ApiError('WISH_CONFLICT', '찜 상태를 다시 확인하고 있어요', 409);
  const { epoch } = await api.delete<Pick<WishState, 'epoch'>>(url, {
    headers: { ...headers, 'If-Match': current.wishTag },
  });
  return { epoch, wished: false, wishTag: null };
};
