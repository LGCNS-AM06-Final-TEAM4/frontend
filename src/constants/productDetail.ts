export const PRODUCT_DETAIL_COPY = {
  back: '뒤로 가기',
  noReviews: '아직 리뷰가 없어요',
  priceUnknown: '가격 확인 중',
  soldOut: '품절',
  description: '상품 설명',
  specs: '상세 정보',
  ingredients: '원재료',
  allergens: '알레르기 정보',
  storage: '보관 방법',
  wish: '찜하기',
  unwish: '찜 해제',
  addToCart: '장바구니 담기',
  cartSoldOut: '품절된 상품이에요',
  cartUnavailable: '지금은 담을 수 없어요',
} as const;

export const PRODUCT_DETAIL_TOAST_COPY = {
  wished: '찜한 상품에 담았어요',
  unwished: '찜을 해제했어요',
  wishStale: '찜 상태가 바뀌어 다시 불러왔어요. 다시 눌러 주세요',
  wishFailed: '찜 상태를 바꾸지 못했어요',
  wishLoadFailed: '찜 상태를 불러오지 못했어요. 다시 시도해 주세요',
  cartAdded: '장바구니에 담았어요',
  cartView: '보기',
} as const;

export const ADD_TO_CART_ERROR_COPY: Record<string, string> = {
  QUANTITY_ABOVE_MAX: '한 상품은 99개까지 담을 수 있어요',
  PRODUCT_SOLD_OUT: '품절된 상품이에요',
  PRODUCT_NOT_READY: '상품 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요',
};
