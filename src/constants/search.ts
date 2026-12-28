export type SearchSort = 'POPULAR' | 'PRICE_ASC' | 'PRICE_DESC';

export const DEFAULT_SEARCH_SORT: SearchSort = 'POPULAR';

export const SEARCH_SORT_OPTIONS = [
  { value: 'POPULAR', label: '인기순' },
  { value: 'PRICE_ASC', label: '낮은 가격순' },
  { value: 'PRICE_DESC', label: '높은 가격순' },
] as const satisfies readonly { value: SearchSort; label: string }[];

export const SEARCH_ERROR_CODE = {
  VERSION_CONFLICT: 'VERSION_CONFLICT',
  KEYWORD_NOT_FOUND: 'KEYWORD_NOT_FOUND',
  POPULAR_NOT_READY: 'POPULAR_SEARCH_NOT_READY',
  SAFETY_NOT_READY: 'SAFETY_CONTEXT_NOT_READY',
  HISTORY_NOT_READY: 'SEARCH_HISTORY_NOT_READY',
  INGREDIENT_NOT_READY: 'INGREDIENT_DATA_NOT_READY',
  STALE_CURSOR: 'STALE_CURSOR',
  QUERY_EXPIRED: 'SEARCH_QUERY_EXPIRED',
} as const;

export const SEARCH_PAGE_SIZE = 20;
export const AUTOCOMPLETE_DELAY_MS = 180;
// 서버가 받는 검색어 길이 한도
export const SEARCH_KEYWORD_MAX_LENGTH = 255;

export const SEARCH_COPY = {
  placeholder: '상품, 브랜드 검색',
  back: '뒤로 가기',
  cancel: '취소',
  clear: '검색어 지우기',
  edit: (keyword: string) => `검색어 수정, 현재 ${keyword}`,
  recent: '최근 검색',
  recentError: '최근 검색어를 불러오지 못했어요. 다시 시도',
  deleteRecent: (keyword: string) => `${keyword} 최근 검색어 삭제`,
  popular: '지금 많이 찾는 상품',
  suggestions: '추천 검색어와 상품',
  loading: '검색 결과를 불러오는 중',
  count: (total: number) => `상품 ${total.toLocaleString('ko-KR')}개`,
  sort: (label: string) => `정렬 기준, 현재 ${label}`,
  imagePending: '이미지를 준비 중이에요',
  addToCart: '장바구니 담기',
  soldOut: '품절',
  notOnSale: '판매 준비 중',
  loadMoreError: '더 불러오지 못했어요. 다시 시도',
  restart: '상품 정보가 바뀌었어요. 처음부터 다시 보기',
} as const;

export const SEARCH_EMPTY_COPY = {
  title: '검색 결과가 없어요',
  description: '다른 검색어로 찾아보세요',
  action: '다른 상품 검색하기',
} as const;

export const SEARCH_ERROR_COPY = {
  title: '검색 결과를 불러오지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  action: '다시 시도',
} as const;

export const SEARCH_TOAST_COPY = {
  addedToCart: '장바구니에 담았어요',
  addToCartFailed: '장바구니에 담지 못했어요',
  deleteFailed: '최근 검색어를 지우지 못했어요. 다시 시도해 주세요',
} as const;

export const SEARCH_ADD_TO_CART_ERROR_COPY: Record<string, string> = {
  QUANTITY_ABOVE_MAX: '한 상품은 99개까지 담을 수 있어요',
  PRODUCT_SOLD_OUT: '품절된 상품이에요',
  PRODUCT_NOT_READY: '상품 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요',
};
