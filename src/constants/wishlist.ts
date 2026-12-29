export const WISHLIST_PAGE_SIZE = 20;
export const WISHLIST_BATCH_DELETE_MAX = 100;

export const WISHLIST_ERROR_CODE = {
  WISH_CONFLICT: 'WISH_CONFLICT',
  STALE_EPOCH: 'STALE_EPOCH',
  CURSOR_INVALID: 'CURSOR_INVALID',
} as const;

export const WISHLIST_STALE_CODES = new Set<string>([
  WISHLIST_ERROR_CODE.WISH_CONFLICT,
  WISHLIST_ERROR_CODE.STALE_EPOCH,
]);

export const WISHLIST_STALE_PRODUCT_CODES = new Set<string>([
  'PRODUCT_NOT_FOUND',
  'PRODUCT_SOLD_OUT',
  'PRODUCT_NOT_READY',
]);

export const WISHLIST_COPY = {
  title: '찜',
  categoriesLabel: '찜 상품 카테고리',
  allCategory: '전체',
  count: (total: number) => `상품 ${total.toLocaleString('ko-KR')}개`,
  edit: '편집',
  done: '완료',
  selectAll: '전체 선택',
  selectedCount: (selected: number, total: number) => `${selected}/${total}`,
  selectItem: (name: string) => `${name} 선택`,
  remove: '찜 해제',
  loading: '찜한 상품을 불러오는 중',
  imagePending: '이미지를 준비 중이에요',
  priceUnknown: '가격 정보 확인 중',
  addToCart: (name: string) => `${name} 장바구니 담기`,
  loadMoreError: '더 불러오지 못했어요. 다시 시도',
  cursorExpired: '목록이 바뀌었어요. 처음부터 다시 보기',
} as const;

export const WISHLIST_EMPTY_COPY = {
  all: {
    title: '아직 찜한 상품이 없어요',
    description: '마음에 드는 상품을 찜해 보세요',
    action: '상품 둘러보기',
  },
  category: {
    title: '이 카테고리에 찜한 상품이 없어요',
    description: '다른 카테고리나 전체 목록을 확인해 보세요',
    action: '전체 보기',
  },
} as const;

export const WISHLIST_ERROR_COPY = {
  title: '찜한 상품을 불러오지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  action: '다시 시도',
} as const;

export const WISHLIST_TOAST_COPY = {
  addedToCart: '장바구니에 담았어요',
  addToCartFailed: '장바구니에 담지 못했어요',
  removed: '찜을 해제했어요',
  removeFailed: '찜을 해제하지 못했어요. 다시 시도해 주세요',
  partialRemoveFailed: '일부 상품만 찜 해제되었어요. 남은 항목을 다시 시도해 주세요',
  stale: '찜 목록이 바뀌어 최신 상태로 불러왔어요',
} as const;

export const WISHLIST_ADD_TO_CART_ERROR_COPY: Record<string, string> = {
  PRODUCT_SOLD_OUT: '품절된 상품이에요',
  QUANTITY_ABOVE_MAX: '한 상품은 99개까지 담을 수 있어요',
  PRODUCT_NOT_READY: '상품 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요',
};
