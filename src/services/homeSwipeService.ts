import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { api } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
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

export type HomeFeedParams = {
  feed: SwipeFeed;
  categoryId: string | null;
  anchorProductId: string | null;
  cursor?: string | null;
};
export type HomeFeedPage = {
  items: HomeSwipeProduct[];
  wishlistCount: number;
  nextCursor: string | null;
  exhausted: boolean;
};

export type HomeCategory = { categoryId: string | null; name: string; order: number };

export type HomeScope = {
  mode: 'POPULAR' | 'PERSONAL';
  categoryId: string | null;
  view: 'CARD' | 'LIST';
};

// 버전 값은 JSON 문자열로 오가므로 숫자로 바꾸지 않음
type HomeSessionVersion = { sessionId: string; scopeGeneration: string; epoch: string };

export type HomeScopeRequest = HomeScope &
  Partial<HomeSessionVersion> & {
    commandId: string;
    expectedAuthorityRevision?: string;
    anchorProductId?: string;
    snapshotVersion?: string;
    restart?: boolean;
  };

export type HomeScopeResponse = Omit<HomeScope, 'view'> &
  HomeSessionVersion & {
    authorityRevision: string;
    snapshotVersion: string;
    stagedSafety: { safetyActionId: string } | null;
  };

export type HomeSession = HomeScopeResponse & Pick<HomeScope, 'view'>;

export type HomeProductsRequest = HomeSessionVersion & {
  snapshotVersion: string;
  categoryId: string | null;
} & ({ anchorProductId: string } | { cursor: string } | { restart: true });

export interface HomeListProduct {
  productId: string;
  name: string;
  imageUrl: string | null;
  price: number;
  discountPrice: number;
  discountRate: number;
  rating: number;
  reviewCount: number;
  soldOut: boolean;
}

export type HomeProductsPage = {
  snapshotVersion: string;
  anchorFallback: boolean;
  nextCursor: string | null;
  hasNext: boolean;
  items: HomeListProduct[];
};

export type HomeDailySummary = {
  date: string;
  viewedCount: number;
  cartAddedCount: number | null;
  currentCartCount: number | null;
};
export type HomeEndPreview = 'end' | 'end-empty' | 'end-null';

const FALLBACK_CATEGORIES: HomeCategory[] = [{ categoryId: null, name: '전체', order: 0 }];

const isHomeCategoriesMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const loadMock = async () =>
  import.meta.env.DEV ? (await import('./homeSwipeMock')).mockHomeSwipe : null;

export const changeHomeScope = async (p: HomeScopeRequest): Promise<HomeSession> => {
  const res: HomeScopeResponse = (await (await loadMock())?.changeScope(p)) ?? {
    sessionId: 'noop',
    scopeGeneration: '0',
    epoch: '0',
    authorityRevision: '0',
    snapshotVersion: '0',
    stagedSafety: null,
    mode: p.mode,
    categoryId: p.categoryId,
  };
  // 서버 응답에는 view가 없어 요청한 값을 함께 보관
  return { ...res, view: p.view };
};

export const homeSwipeQueries = {
  categories: (mock?: boolean) => {
    const useMock = mock ?? isHomeCategoriesMock();
    return queryOptions({
      queryKey: useMock
        ? ([...queryKeys.home.categories(), 'mock'] as const)
        : queryKeys.home.categories(),
      queryFn: async (): Promise<HomeCategory[]> => {
        if (useMock) return (await loadMock())?.fetchCategories() ?? FALLBACK_CATEGORIES;
        const response = await api.get<{ items?: HomeCategory[] }>('/v1/home/categories');
        return response?.items?.length ? response.items : FALLBACK_CATEGORIES;
      },
      staleTime: Infinity,
    });
  },
  session: (scope: HomeScope) =>
    queryOptions({
      queryKey: queryKeys.home.session(),
      queryFn: () => changeHomeScope({ commandId: generateIdempotencyKey(), ...scope }),
      staleTime: Infinity,
    }),
  products: (session: HomeSession, anchorProductId: string | null) => {
    const { sessionId, scopeGeneration, epoch, snapshotVersion, categoryId } = session;
    const base = { sessionId, scopeGeneration, epoch, snapshotVersion, categoryId };
    return infiniteQueryOptions({
      queryKey: queryKeys.home.products({ ...base, anchorProductId }),
      initialPageParam: null as string | null,
      queryFn: async ({ pageParam: cursor }): Promise<HomeProductsPage> =>
        (await loadMock())?.fetchProducts({
          ...base,
          ...(cursor ? { cursor } : anchorProductId ? { anchorProductId } : { restart: true }),
        }) ?? {
          snapshotVersion,
          anchorFallback: false,
          nextCursor: null,
          hasNext: false,
          items: [],
        },
      getNextPageParam: (p) => (p.hasNext ? p.nextCursor : undefined),
      // 카드에서 바뀐 제외 재료가 바로 반영되도록 목록은 들어올 때마다 새로 받음
      gcTime: 0,
    });
  },
  summary: (preview?: HomeEndPreview) =>
    queryOptions({
      queryKey: queryKeys.home.summary(preview),
      queryFn: async (): Promise<HomeDailySummary> =>
        (await loadMock())?.fetchDailySummary(preview) ?? {
          date: '',
          viewedCount: 0,
          cartAddedCount: null,
          currentCartCount: null,
        },
      staleTime: 0,
      gcTime: 0,
    }),
  feed: (params: Omit<HomeFeedParams, 'cursor'>) =>
    infiniteQueryOptions({
      queryKey: queryKeys.products.list(params),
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
}): Promise<{ accepted: boolean }> =>
  (await loadMock())?.submitDislikeFeedback(p) ?? { accepted: true };

export const undoHomeSwipe = async (p: { pendingActionId: string; productId: string }) =>
  void (await (await loadMock())?.undoSwipe(p));

export const toggleHomeWishlist = async (id: string, next: boolean) =>
  void (await (await loadMock())?.toggleWishlist(id, next));

export const addHomeProductToCart = async (
  id: string,
  skuId?: string,
): Promise<{ cartCount?: number }> => (await loadMock())?.addToCart(id, skuId) ?? {};
