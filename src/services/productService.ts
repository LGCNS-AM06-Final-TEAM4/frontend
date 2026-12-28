import { infiniteQueryOptions, queryOptions, skipToken } from '@tanstack/react-query';
import { api, ApiError, queryKeys } from '@/lib';

export type SaleStatus = 'ON_SALE' | 'SOLD_OUT' | 'UNKNOWN';

export interface ProductOption {
  skuId: string;
  optionName: string;
  price: number | null;
  saleStatus: SaleStatus;
}

export interface ProductDetail {
  productId: string;
  brand: string | null;
  name: string;
  description: string | null;
  imageUrls: string[];
  // 정가
  price: number | null;
  // 실제 판매가
  discountPrice: number | null;
  discountRate: number | null;
  detailText: string | null;
  ingredientsText: string | null;
  allergensText: string | null;
  storageText: string | null;
  detailImageUrls: string[];
  options: ProductOption[];
  saleStatus: SaleStatus;
  soldOut: boolean | null;
  rating: number | null;
  reviewCount: number | null;
}

export interface ProductReview {
  reviewId: string;
  rating: number | null;
  content: string | null;
  authorDisplay: string | null;
  // 원천마다 형식이 다른 문자열이라 날짜로 바꾸지 않음
  reviewDate: string | null;
  sourceName: string | null;
}

// rating과 reviewCount는 상품 전체 값이라 받은 items 수와 다를 수 있음
export interface ProductReviewsPage {
  rating: number | null;
  reviewCount: number | null;
  items: ProductReview[];
  nextCursor: string | null;
  hasNext: boolean;
}

export interface RecommendationOrigin {
  fromHomePersonal: true;
  sessionId: string;
  snapshotVersion: string;
  cardToken: string;
}

export interface RecommendationReason {
  reasonType: 'ATTRIBUTE' | 'POPULAR' | 'NONE';
  message: string | null;
}

const REVIEW_PAGE_SIZE = 10;

export const USE_PRODUCT_MOCK =
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const getPreview = () => new URLSearchParams(window.location.search).get('preview');

const getMockProduct = async (id: string): Promise<ProductDetail> => {
  const { mockHomeSwipe } = await import('./homeSwipeMock');
  const preview = getPreview();
  if (preview === 'loading') return new Promise(() => {});
  if (preview === 'error') throw new ApiError('INTERNAL_ERROR', '일시적인 오류가 발생했어요', 500);
  const productId = /^\d+$/.test(id) ? `prod-${id}` : id;
  const { items } = await mockHomeSwipe.fetchCards({
    feed: 'popular',
    categoryId: null,
    anchorProductId: productId,
  });
  const card = items[0];
  const noReviews = id === 'mock-no-reviews' || preview === 'no-reviews';
  if (!card || (card.id !== productId && id !== 'mock-no-reviews'))
    throw new ApiError('PRODUCT_NOT_FOUND', '상품을 찾을 수 없어요', 404);
  const unknown = preview === 'unknown';
  const soldOut = unknown ? null : card.soldOut || preview === 'sold-out';
  const saleStatus = unknown ? 'UNKNOWN' : soldOut ? 'SOLD_OUT' : 'ON_SALE';
  const description = `${card.name}, 받는 날 바로 즐기기 좋아요`;
  return {
    productId,
    brand: card.brand,
    name: card.name,
    description,
    imageUrls: card.images,
    price: card.originalPrice,
    discountPrice: preview === 'no-price' ? null : card.price,
    discountRate: card.discountRate,
    detailText: `${description}\n도시락, 소풍, 홈파티에 두루 어울려요.`,
    ingredientsText: card.ingredients?.map(({ name }) => name).join(', ') ?? null,
    allergensText: null,
    storageText: '냉장 보관 (0~10℃)',
    detailImageUrls: card.images.slice(1, 2),
    options: [{ skuId: productId, optionName: card.name, price: card.price, saleStatus }],
    saleStatus,
    soldOut,
    rating: noReviews ? null : card.rating,
    reviewCount: noReviews ? 0 : card.reviewCount,
  };
};

const MOCK_REVIEWS = [
  ['민서', 5, '아이가 한입에 먹기 좋아해요. 소풍 도시락으로 딱이에요.'],
  ['요리하는 지원', 4, '홈파티에 내놨더니 금방 없어졌어요. 다음엔 2세트!'],
  [null, null, '양이 넉넉해서 둘이 먹기 좋았어요.'],
] as const;

const getMockReviews = async (id: string, cursor: string | null): Promise<ProductReviewsPage> => {
  const { rating, reviewCount } = await getMockProduct(id);
  const total = reviewCount === 0 || getPreview() === 'reviews-uncollected' ? 0 : 12;
  const start = Number(cursor ?? 0);
  const end = Math.min(start + REVIEW_PAGE_SIZE, total);
  const items = Array.from({ length: end - start }, (_, i) => {
    const [authorDisplay, score, content] = MOCK_REVIEWS[(start + i) % MOCK_REVIEWS.length];
    const reviewId = `review-${start + i}`;
    return {
      reviewId,
      rating: score,
      content,
      authorDisplay,
      reviewDate: '26.12.20',
      sourceName: null,
    };
  });
  const hasNext = end < total;
  return { rating, reviewCount, items, nextCursor: hasNext ? String(end) : null, hasNext };
};

const productPath = (productId: string) => `/v1/products/${encodeURIComponent(productId)}`;

export const getProductDetail = (productId: string) =>
  USE_PRODUCT_MOCK ? getMockProduct(productId) : api.get<ProductDetail>(productPath(productId));

const getProductReviews = (productId: string, cursor: string | null) =>
  USE_PRODUCT_MOCK
    ? getMockReviews(productId, cursor)
    : api.get<ProductReviewsPage>(`${productPath(productId)}/reviews`, {
        params: { cursor: cursor ?? undefined, size: REVIEW_PAGE_SIZE },
      });

const getRecommendationReason = async (
  productId: string,
  { sessionId, snapshotVersion, cardToken }: RecommendationOrigin,
): Promise<RecommendationReason> =>
  USE_PRODUCT_MOCK
    ? { reasonType: 'ATTRIBUTE', message: '최근 담은 간편식이랑 비슷해서 골라봤어요' }
    : api.get(`/v1/home/recommendation-reasons/${encodeURIComponent(productId)}`, {
        params: { snapshotVersion, sessionId },
        headers: { 'Origin-Token': cardToken },
      });

export const productQueries = {
  detail: (productId: string) =>
    queryOptions({
      queryKey: queryKeys.products.detail(productId),
      queryFn: () => getProductDetail(productId),
    }),
  reviews: (productId: string) =>
    infiniteQueryOptions({
      queryKey: queryKeys.products.reviews(productId),
      queryFn: ({ pageParam }) => getProductReviews(productId, pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (page) => (page.hasNext ? page.nextCursor : undefined),
    }),
  // 부가 정보라 실패해도 다시 시도하지 않고 숨김
  reason: (productId: string, origin: RecommendationOrigin | null) =>
    queryOptions({
      queryKey: queryKeys.home.reason(productId, origin?.cardToken),
      queryFn: origin ? () => getRecommendationReason(productId, origin) : skipToken,
      staleTime: Infinity,
      retry: false,
    }),
};
