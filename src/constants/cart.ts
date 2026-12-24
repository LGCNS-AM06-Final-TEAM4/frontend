export const CART_COPY = {
  title: '장바구니',
  selectAll: '전체 선택',
  removeSelected: '선택 삭제',
  comboHeading: '조합',
  itemHeading: '담은 상품',
  comboDetail: '조합 상세 보기',
  soldOut: '품절',
  soldOutHint: '비슷한 상품은 홈에서 검색해 담아주세요',
  order: '주문하기',
} as const;

export const CART_EMPTY_COPY = {
  title: '장바구니가 비어 있어요',
  description: 'AI 장보기로 담아 보세요',
  action: 'AI 장보기로 담기',
} as const;

export const CART_ERROR_COPY = {
  title: '장바구니를 불러오지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  action: '다시 시도',
} as const;
