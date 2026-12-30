import {
  infiniteQueryOptions,
  queryOptions,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { WISHLIST_BATCH_DELETE_MAX, WISHLIST_PAGE_SIZE } from '@/constants/wishlist';
import { api, ApiError, queryKeys, toApiError } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import type {
  HomeCardsPage,
  HomeFeedPage,
  HomeSession,
  HomeSwipeProduct,
} from '@/services/homeSwipeService';

// epoch은 JSON 문자열로 오가므로 숫자로 바꾸지 않음
export interface WishState {
  epoch: string;
  wished: boolean;
  // 해제할 때 If-Match에 따옴표까지 그대로 보냄
  wishTag: string | null;
  authorityRevision?: string;
  wishCount?: number;
}

interface WishStatusResponse {
  epoch: string;
  items: (Omit<WishState, 'epoch'> & {
    productId: string;
    activeAddEventId: string | null;
    wishlistRevision: string | null;
  })[];
}

export interface WishCategoryCount {
  categoryId: string;
  count: number;
}

export interface WishItem {
  productId: string;
  wished: true;
  activeAddEventId: string;
  wishlistRevision: string;
  wishTag: string;
  wishedAt: string;
  name: string;
  imageUrl: string | null;
  price: number | null;
  discountPrice: number | null;
  discountRate: number | null;
  soldOut: boolean | null;
}

export interface WishListPage {
  epoch: string;
  allCount: number;
  totalCount: number;
  hasNext: boolean;
  nextCursor: string | null;
  categoryCounts: WishCategoryCount[];
  items: WishItem[];
}

export interface BatchDeleteWishTarget {
  productId: string;
  activeAddEventId: string;
  wishlistRevision: string;
}

export interface BatchDeleteWishesRequest {
  epoch: string;
  targets: BatchDeleteWishTarget[];
}

export interface BatchDeleteWishesResponse {
  epoch: string;
  removedCount: number;
  authorityRevision: string;
  wishCount: number;
}

export class BatchDeletePartialError extends ApiError {
  readonly removedBeforeFailure: number;

  constructor(error: ApiError, removedBeforeFailure: number) {
    super(error.code, error.message, error.status, { cause: error });
    this.name = 'BatchDeletePartialError';
    this.removedBeforeFailure = removedBeforeFailure;
  }
}

interface MockWishRecord {
  categoryId: string;
  item: WishItem;
}

const MOCK_DELAY_MS = 250;
const MOCK_REMOVE_ERROR_DELAY_MS = 350;
const MOCK_PAGE_SIZE = 6;
const MOCK_INITIAL_WISH_IDS = [
  'prod-101',
  'prod-102',
  'prod-103',
  'prod-104',
  'prod-105',
  'prod-106',
  'prod-107',
  'prod-108',
  'prod-110',
  'prod-114',
];
const MOCK_NO_DISCOUNT_ID = 'prod-108';

let mockEpoch = 1;
let mockAuthorityRevision = 1;
let mockWishlistRecords: MockWishRecord[] | null = null;

const delay = (ms = MOCK_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

const hasMockQueryParam = () =>
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock');

const getWishlistMockScenario = () =>
  import.meta.env.DEV ? new URLSearchParams(window.location.search).get('mock') : null;

const isWishlistMock = () => import.meta.env.VITE_USE_REAL_API !== 'true' || hasMockQueryParam();

const toMockState = (wished: boolean): WishState => ({
  epoch: String(mockEpoch),
  wished,
  wishTag: wished ? '"mock-wish"' : null,
});

const toMockWishRecord = (
  product: HomeSwipeProduct,
  revision: number,
  wishedAt: string,
): MockWishRecord => {
  const noDiscount = product.id === MOCK_NO_DISCOUNT_ID;
  return {
    categoryId: product.category,
    item: {
      productId: product.id,
      wished: true,
      activeAddEventId: `mock-event-${product.id}`,
      wishlistRevision: String(revision),
      wishTag: `"mock-wish-${product.id}"`,
      wishedAt,
      name: product.name,
      imageUrl: product.images[0] ?? null,
      price: noDiscount ? product.price : product.originalPrice,
      discountPrice: product.price,
      discountRate: noDiscount ? 0 : product.discountRate,
      soldOut: product.soldOut,
    },
  };
};

const loadAllMockProducts = async () => {
  const { mockHomeSwipe } = await import('./homeSwipeMock');
  const params = { feed: 'popular', categoryId: null, anchorProductId: null } as const;
  const first = await mockHomeSwipe.fetchCards(params);
  const rest = first.nextCursor
    ? await mockHomeSwipe.fetchCards({ ...params, cursor: first.nextCursor })
    : { items: [] };
  return { mockHomeSwipe, products: [...first.items, ...rest.items] };
};

const ensureMockWishlist = async (): Promise<MockWishRecord[]> => {
  if (mockWishlistRecords) return mockWishlistRecords;
  const { mockHomeSwipe, products } = await loadAllMockProducts();
  const byId = new Map(products.map((product) => [product.id, product]));
  const initialIds = [
    ...new Set([
      ...MOCK_INITIAL_WISH_IDS,
      ...products.filter((product) => product.isWished).map((product) => product.id),
    ]),
  ];
  const baseTime = Date.now();
  mockWishlistRecords = initialIds.flatMap((id, index) => {
    const product = byId.get(id);
    if (!product) return [];
    return [
      toMockWishRecord(product, index + 1, new Date(baseTime - index * 60_000).toISOString()),
    ];
  });
  await Promise.all(
    mockWishlistRecords.map(({ item }) => mockHomeSwipe.toggleWishlist(item.productId, true)),
  );
  return mockWishlistRecords;
};

const buildMockCategoryCounts = (records: MockWishRecord[]): WishCategoryCount[] => {
  const counts = new Map<string, number>();
  for (const { categoryId } of records) counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  return [...counts.entries()].map(([categoryId, count]) => ({ categoryId, count }));
};

const getMockWishList = async ({
  categoryId,
  cursor,
}: {
  categoryId: string | null;
  cursor: string | null;
}): Promise<WishListPage> => {
  await delay();
  const scenario = getWishlistMockScenario();
  if (scenario === 'error') {
    throw new ApiError('INTERNAL_ERROR', '찜한 상품을 불러오지 못했어요', 500);
  }
  if (scenario === 'empty') {
    return {
      epoch: String(mockEpoch),
      allCount: 0,
      totalCount: 0,
      hasNext: false,
      nextCursor: null,
      categoryCounts: [],
      items: [],
    };
  }
  const records = await ensureMockWishlist();
  const filtered = categoryId
    ? records.filter((record) => record.categoryId === categoryId)
    : records;
  const start = Number(cursor ?? 0);
  const end = start + MOCK_PAGE_SIZE;
  const hasNext = end < filtered.length;
  return {
    epoch: String(mockEpoch),
    allCount: records.length,
    totalCount: filtered.length,
    hasNext,
    nextCursor: hasNext ? String(end) : null,
    categoryCounts: buildMockCategoryCounts(records),
    items: filtered.slice(start, end).map((record) => record.item),
  };
};

const batchDeleteMockWishes = async (
  targets: BatchDeleteWishTarget[],
): Promise<BatchDeleteWishesResponse> => {
  const scenario = getWishlistMockScenario();
  if (scenario === 'remove-error') {
    await delay(MOCK_REMOVE_ERROR_DELAY_MS);
    throw new ApiError('INTERNAL_ERROR', '찜을 해제하지 못했어요', 500);
  }
  await delay();
  const records = await ensureMockWishlist();
  const targetIds = new Set(targets.map((target) => target.productId));
  const beforeCount = records.length;
  mockWishlistRecords = records.filter((record) => !targetIds.has(record.item.productId));
  const removedCount = beforeCount - mockWishlistRecords.length;
  mockEpoch += 1;
  mockAuthorityRevision += 1;
  const { mockHomeSwipe } = await import('./homeSwipeMock');
  await Promise.all([...targetIds].map((id) => mockHomeSwipe.toggleWishlist(id, false)));
  return {
    epoch: String(mockEpoch),
    removedCount,
    authorityRevision: String(mockAuthorityRevision),
    wishCount: mockWishlistRecords.length,
  };
};

export const getWishStatus = async (productId: string): Promise<WishState> => {
  if (isWishlistMock()) {
    await ensureMockWishlist();
    const { mockHomeSwipe } = await import('./homeSwipeMock');
    const { items } = await mockHomeSwipe.fetchCards({
      feed: 'popular',
      categoryId: null,
      anchorProductId: productId,
    });
    return toMockState(items[0]?.id === productId && items[0].isWished);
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

const getWishList = async ({
  categoryId,
  cursor,
}: {
  categoryId: string | null;
  cursor: string | null;
}): Promise<WishListPage> => {
  if (isWishlistMock()) return getMockWishList({ categoryId, cursor });
  return api.get<WishListPage>('/v1/wishes', {
    params: {
      ...(categoryId ? { categoryId } : {}),
      ...(cursor ? { cursor } : {}),
      size: WISHLIST_PAGE_SIZE,
    },
  });
};

export const wishListQuery = (categoryId: string | null, mockScenario: string | null = null) =>
  infiniteQueryOptions({
    queryKey:
      mockScenario !== null
        ? ([...queryKeys.wishes.list(categoryId), mockScenario] as const)
        : queryKeys.wishes.list(categoryId),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => getWishList({ categoryId, cursor: pageParam }),
    getNextPageParam: (page) => (page.hasNext && page.nextCursor ? page.nextCursor : undefined),
    staleTime: 0,
  });

export const getWishAllCount = async (): Promise<number> =>
  isWishlistMock()
    ? (await ensureMockWishlist()).length
    : (await api.get<WishListPage>('/v1/wishes', { params: { size: 1 } })).allCount;
const NUMERIC_REV = /^\d+$/;
export const syncHomeAuthorityRevision = (qc: QueryClient, rev?: string) => {
  if (isWishlistMock() || !rev || !NUMERIC_REV.test(rev)) return;
  qc.setQueryData<HomeSession>(queryKeys.home.session(), (p) =>
    !p ||
    p.isMock ||
    p.sessionId === 'noop' ||
    (NUMERIC_REV.test(p.authorityRevision) && BigInt(rev) <= BigInt(p.authorityRevision))
      ? p
      : { ...p, authorityRevision: rev },
  );
};
// 홈 카드의 하트와 찜 개수를 바뀐 찜 상태에 맞춤
export const patchHomeWishlistCache = (qc: QueryClient, id: string, next: boolean) => {
  let found = false;
  let changed = false;
  const patch = (list?: HomeSwipeProduct[]) => {
    if (!Array.isArray(list) || !list.some((c) => c.id === id)) return null;
    found = true;
    if (!list.some((c) => c.id === id && c.isWished !== next)) return null;
    changed = true;
    return list.map((c) => (c.id === id ? { ...c, isWished: next } : c));
  };
  qc.setQueriesData<InfiniteData<HomeFeedPage>>({ queryKey: queryKeys.products.all }, (c) => {
    if (Array.isArray(c?.pages) && c.pages.some((p) => p?.items?.some((i) => i.id === id)))
      found = true;
    if (
      !Array.isArray(c?.pages) ||
      !c.pages.some(
        (p) => Array.isArray(p?.items) && p.items.some((i) => i.id === id && i.isWished !== next),
      )
    )
      return c;
    changed = true;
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
  qc.setQueriesData<InfiniteData<HomeCardsPage>>(
    { queryKey: [...queryKeys.home.all, 'cards'] },
    (c) => {
      const nextPages = Array.isArray(c?.pages) ? c.pages.map((p) => patch(p?.cards)) : null;
      return c && nextPages?.some(Boolean)
        ? { ...c, pages: c.pages.map((p, i) => ({ ...p, cards: nextPages[i] ?? p.cards })) }
        : c;
    },
  );
  qc.setQueryData<HomeSession>(queryKeys.home.session(), (p) => {
    const cards = patch(p?.cards);
    return p && cards ? { ...p, cards } : p;
  });
  if (changed || !found)
    qc.setQueryData<number>(queryKeys.home.wishCount(), (n) =>
      typeof n === 'number' ? Math.max(0, n + (next ? 1 : -1)) : n,
    );
};

export const toggleWish = async (productId: string, current: WishState): Promise<WishState> => {
  const wished = !current.wished;
  if (isWishlistMock()) {
    const records = await ensureMockWishlist();
    const { mockHomeSwipe, products } = await loadAllMockProducts();
    await mockHomeSwipe.toggleWishlist(productId, wished);
    mockEpoch += 1;
    mockAuthorityRevision += 1;
    if (!wished) {
      mockWishlistRecords = records.filter((record) => record.item.productId !== productId);
    } else if (!records.some((record) => record.item.productId === productId)) {
      const product = products.find((item) => item.id === productId);
      if (product) {
        mockWishlistRecords = [
          toMockWishRecord(product, mockAuthorityRevision, new Date().toISOString()),
          ...records,
        ];
      }
    }
    return {
      ...toMockState(wished),
      authorityRevision: String(mockAuthorityRevision),
      wishCount: mockWishlistRecords?.length ?? 0,
    };
  }
  const url = `/v1/wishes/${encodeURIComponent(productId)}`;
  const headers = {
    'Idempotency-Key': generateIdempotencyKey(),
    'Preference-Epoch': current.epoch,
  };
  if (wished) return api.put<WishState>(url, undefined, { headers });
  // 태그가 없으면 서버가 거절하므로 보내지 않고 재조회로 넘김
  if (!current.wishTag) throw new ApiError('WISH_CONFLICT', '찜 상태를 다시 확인하고 있어요', 409);
  const { epoch, authorityRevision, wishCount } = await api.delete<WishState>(url, {
    headers: { ...headers, 'If-Match': current.wishTag },
  });
  return { epoch, wished: false, wishTag: null, authorityRevision, wishCount };
};

export const batchDeleteWishes = async ({
  epoch,
  targets,
}: BatchDeleteWishesRequest): Promise<BatchDeleteWishesResponse> => {
  const uniqueTargets = [...new Map(targets.map((target) => [target.productId, target])).values()];
  if (uniqueTargets.length === 0) {
    return { epoch, removedCount: 0, authorityRevision: '0', wishCount: 0 };
  }
  if (isWishlistMock()) return batchDeleteMockWishes(uniqueTargets);

  let currentEpoch = epoch;
  let totalRemoved = 0;
  let lastResponse: BatchDeleteWishesResponse | null = null;

  for (let i = 0; i < uniqueTargets.length; i += WISHLIST_BATCH_DELETE_MAX) {
    const chunk = uniqueTargets.slice(i, i + WISHLIST_BATCH_DELETE_MAX);
    try {
      const response = await api.post<BatchDeleteWishesResponse>(
        '/v1/wishes/batch-delete',
        { targets: chunk },
        {
          headers: {
            'Idempotency-Key': generateIdempotencyKey(),
            'Preference-Epoch': currentEpoch,
          },
        },
      );
      currentEpoch = response.epoch;
      totalRemoved += response.removedCount;
      lastResponse = response;
    } catch (error) {
      if (totalRemoved > 0) {
        throw new BatchDeletePartialError(toApiError(error), totalRemoved);
      }
      throw error;
    }
  }

  return {
    epoch: lastResponse?.epoch ?? currentEpoch,
    removedCount: totalRemoved,
    authorityRevision: lastResponse?.authorityRevision ?? '0',
    wishCount: lastResponse?.wishCount ?? 0,
  };
};
