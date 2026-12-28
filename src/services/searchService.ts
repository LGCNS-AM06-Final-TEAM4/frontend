import { infiniteQueryOptions, queryOptions, type QueryClient } from '@tanstack/react-query';
import { SEARCH_ERROR_CODE, SEARCH_PAGE_SIZE, type SearchSort } from '@/constants/search';
import { ApiError } from '@/lib/apiError';
import { api, axiosInstance } from '@/lib/axiosInstance';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { generateUuidV7 } from '@/lib/uuidv7';
import type { ApiResponse } from '@/types/api';

export const USE_SEARCH_MOCK =
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

export interface RecentKeywords {
  // 삭제와 검색 기록 요청에 큰따옴표까지 그대로 돌려보내는 값
  etag: string | null;
  items: { keyword: string; searchedAt: string }[];
}

export interface PopularSearch {
  aggregatedAt: string;
  items: { rank: number; productId: string; name: string; thumbnailUrl: string | null }[];
}

// 서버가 선택 집계 대상으로 인정한 응답에만 들어 있음
interface SelectionProof {
  queryId?: string;
  selectionToken?: string;
}

export interface Autocomplete extends SelectionProof {
  keywords: string[];
  products: {
    productId: string;
    name: string;
    imageUrl: string | null;
    price: number | null;
    discountPrice: number | null;
  }[];
}

export interface SearchProductItem {
  productId: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  price: number | null;
  discountPrice: number | null;
  discountRate: number | null;
  rating: number | null;
  reviewCount: number | null;
  soldOut: boolean | null;
}

interface SearchResponse extends SelectionProof {
  totalCount: number;
  items: SearchProductItem[];
  nextCursor: string | null;
  hasNext: boolean;
}

// 다음 페이지도 첫 페이지와 같은 요청 ID를 보내야 서버가 같은 검색으로 봄
export type SearchResultsPage = SearchResponse & { requestId: string };
type SearchPageParam = { cursor: string; requestId: string } | null;

interface SearchRequest {
  keyword: string;
  sort: SearchSort;
  requestId: string;
  cursor?: string;
  recentVersion?: string | null;
}

const BASE = '/v1/products/search';
// 서버가 아직 준비하지 못한 상태라 바로 다시 보내도 같은 응답이 옴
const NOT_READY_CODES = new Set<string>([
  SEARCH_ERROR_CODE.POPULAR_NOT_READY,
  SEARCH_ERROR_CODE.SAFETY_NOT_READY,
  SEARCH_ERROR_CODE.HISTORY_NOT_READY,
  SEARCH_ERROR_CODE.INGREDIENT_NOT_READY,
]);

const retrySearchQuery = (failureCount: number, error: Error) => {
  if (error instanceof ApiError && NOT_READY_CODES.has(error.code)) return false;
  const defaultRetry = queryClient.getDefaultOptions().queries?.retry;
  return typeof defaultRetry === 'function' && defaultRetry(failureCount, error);
};
const MOCK_DELAY = 300;
const MOCK_PAGE_SIZE = 6;
const MOCK_NOT_ON_SALE_ID = 'prod-113';

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

const mockScenario = () =>
  import.meta.env.DEV ? new URLSearchParams(window.location.search).get('mock') : null;

let mockVersion = 1;
let mockRecent: RecentKeywords['items'] = ['꼬마김밥', '크리스마스 4인 홈파티 한상', '떡볶이'].map(
  (keyword) => ({ keyword, searchedAt: new Date().toISOString() }),
);
const mockEtag = () => `"mock-${mockVersion}"`;

const assertMockVersion = (version: string | null) => {
  if (version !== mockEtag())
    throw new ApiError(SEARCH_ERROR_CODE.VERSION_CONFLICT, '최근 검색어를 다시 확인해 주세요', 409);
};

const loadMockProducts = async (): Promise<SearchProductItem[]> => {
  const { mockHomeSwipe } = await import('./homeSwipeMock');
  const params = { feed: 'popular', categoryId: null, anchorProductId: null } as const;
  const first = await mockHomeSwipe.fetchCards(params);
  const rest = await mockHomeSwipe.fetchCards({ ...params, cursor: first.nextCursor });
  return [...first.items, ...rest.items].map((item) => ({
    productId: item.id,
    name: item.name,
    brand: item.brand,
    imageUrl: item.images[0] ?? null,
    price: item.originalPrice,
    discountPrice: item.price,
    discountRate: item.discountRate,
    rating: item.rating,
    reviewCount: item.reviewCount,
    soldOut: item.id === MOCK_NOT_ON_SALE_ID ? null : item.soldOut,
  }));
};

const includesKeyword = (text: string | null, keyword: string) =>
  !!text?.toLowerCase().includes(keyword.toLowerCase());

const findMockProducts = async (keyword: string) =>
  (await loadMockProducts()).filter(
    ({ name, brand }) => includesKeyword(name, keyword) || includesKeyword(brand, keyword),
  );

const mockSearch = async (request: SearchRequest): Promise<SearchResponse> => {
  await delay();
  const { keyword, sort, cursor, recentVersion } = request;
  const scenario = mockScenario();
  if (scenario === 'error') throw new ApiError('SERVICE_UNAVAILABLE', '목업 오류', 503);
  if (recentVersion) {
    assertMockVersion(recentVersion);
    mockRecent = [
      { keyword, searchedAt: new Date().toISOString() },
      ...mockRecent.filter((item) => item.keyword !== keyword),
    ].slice(0, 10);
    mockVersion += 1;
  }
  const matches = scenario === 'empty' ? [] : await findMockProducts(keyword);
  if (sort !== 'POPULAR') {
    const direction = sort === 'PRICE_ASC' ? 1 : -1;
    matches.sort((a, b) => direction * ((a.discountPrice ?? 0) - (b.discountPrice ?? 0)));
  }
  const start = Number(cursor ?? 0);
  const end = start + MOCK_PAGE_SIZE;
  const hasNext = end < matches.length;
  return {
    totalCount: matches.length,
    items: matches.slice(start, end),
    nextCursor: hasNext ? String(end) : null,
    hasNext,
  };
};

const getRecentKeywords = async (): Promise<RecentKeywords> => {
  if (USE_SEARCH_MOCK) {
    await delay();
    return { etag: mockEtag(), items: mockRecent };
  }
  const { data, headers } = await axiosInstance.get<
    ApiResponse<{ items: RecentKeywords['items'] }>
  >(`${BASE}/recent-keywords`);
  const etag: unknown = headers.etag;
  return { etag: typeof etag === 'string' ? etag : null, items: data.data?.items ?? [] };
};

export const deleteRecentKeyword = async ({
  keyword,
  etag,
}: {
  keyword: string;
  etag: string | null;
}) => {
  if (USE_SEARCH_MOCK) {
    await delay();
    assertMockVersion(etag);
    mockRecent = mockRecent.filter((item) => item.keyword !== keyword);
    mockVersion += 1;
    return;
  }
  await api.delete<null>(`${BASE}/recent-keywords`, {
    params: { keyword },
    headers: {
      ...(etag && { 'If-Match': etag }),
      'Idempotency-Key': generateIdempotencyKey(),
    },
  });
};

const getPopularSearch = async (): Promise<PopularSearch> => {
  if (!USE_SEARCH_MOCK) return api.get(`${BASE}/popular`);
  await delay();
  if (mockScenario() === 'popular-503')
    throw new ApiError(SEARCH_ERROR_CODE.POPULAR_NOT_READY, '아직 준비하지 못했어요', 503);
  const items = (await loadMockProducts())
    .slice(0, 5)
    .map(({ productId, name, imageUrl }, index) => ({
      rank: index + 1,
      productId,
      name,
      thumbnailUrl: imageUrl,
    }));
  return { aggregatedAt: new Date().toISOString(), items };
};

const getAutocomplete = async (keyword: string, signal: AbortSignal): Promise<Autocomplete> => {
  if (!USE_SEARCH_MOCK)
    return api.get(`${BASE}/autocomplete`, {
      params: { keyword },
      headers: { 'Search-Request-Id': generateUuidV7() },
      signal,
    });
  const products = await findMockProducts(keyword);
  const texts = products.flatMap(({ name, brand }) => [name, brand ?? '']);
  const keywords = [...new Set(texts)].filter((text) => includesKeyword(text, keyword)).slice(0, 5);
  return { keywords, products: products.slice(0, 10 - keywords.length) };
};

const search = async ({ requestId, ...request }: SearchRequest): Promise<SearchResultsPage> => {
  const { keyword, sort, cursor, recentVersion } = request;
  const page = USE_SEARCH_MOCK
    ? await mockSearch({ requestId, ...request })
    : await api.get<SearchResponse>(BASE, {
        params: { keyword, sort, cursor, size: SEARCH_PAGE_SIZE },
        headers: {
          'Search-Request-Id': requestId,
          ...(recentVersion && { 'Recent-Search-Version': recentVersion }),
        },
      });
  return { ...page, requestId };
};

const recentKeywordsQuery = () =>
  queryOptions({
    queryKey: queryKeys.search.recentKeywords(),
    queryFn: getRecentKeywords,
    retry: retrySearchQuery,
  });

const searchAndRecord = async (client: QueryClient, request: SearchRequest) => {
  const invalidate = () =>
    client.invalidateQueries({ queryKey: queryKeys.search.recentKeywords() });
  // 최근 검색어를 못 읽어도 검색은 되어야 하므로 기록만 건너뜀
  const searchWithVersion = async () => {
    const recent = await client.fetchQuery(recentKeywordsQuery()).catch(() => null);
    return search({ ...request, recentVersion: recent?.etag });
  };

  const page = await searchWithVersion().catch(async (error: unknown) => {
    if (!(error instanceof ApiError) || error.code !== SEARCH_ERROR_CODE.VERSION_CONFLICT)
      throw error;
    await invalidate();
    return searchWithVersion();
  });
  void invalidate();
  return page;
};

export const searchQueries = {
  recentKeywords: recentKeywordsQuery,
  popular: () =>
    queryOptions({
      queryKey: queryKeys.search.popular(),
      queryFn: getPopularSearch,
      retry: retrySearchQuery,
    }),
  autocomplete: (keyword: string) =>
    queryOptions({
      queryKey: queryKeys.search.autocomplete(keyword),
      queryFn: ({ signal }) => getAutocomplete(keyword, signal),
      retry: retrySearchQuery,
    }),
  // recordKeyword는 사용자가 직접 검색했을 때만 true, 정렬 변경과 다음 페이지는 기록하지 않음
  results: (keyword: string, sort: SearchSort, recordKeyword: boolean) =>
    infiniteQueryOptions({
      queryKey: queryKeys.search.results({ keyword, sort }),
      initialPageParam: null as SearchPageParam,
      queryFn: ({ client, pageParam }) => {
        if (pageParam) return search({ keyword, sort, ...pageParam });
        const request = { keyword, sort, requestId: generateUuidV7() };
        return recordKeyword ? searchAndRecord(client, request) : search(request);
      },
      getNextPageParam: ({ hasNext, nextCursor, requestId }): SearchPageParam | undefined =>
        hasNext && nextCursor ? { cursor: nextCursor, requestId } : undefined,
      retry: retrySearchQuery,
    }),
};

// 집계용이라 실패해도 상세 이동을 막지 않고 알리지도 않음
export const recordSearchSelection = (
  { queryId, selectionToken }: SelectionProof,
  productId: string,
  source: 'RESULTS' | 'AUTOCOMPLETE',
) => {
  if (USE_SEARCH_MOCK || !queryId || !selectionToken) return;
  void api
    .post<null>(`${BASE}/selections`, { queryId, productId, source, selectionToken })
    .catch(() => undefined);
};
