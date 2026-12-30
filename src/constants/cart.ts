export const CART_COPY = {
  title: '장바구니',
  selectAll: '전체 선택',
  removeSelected: '선택 삭제',
  comboHeading: '조합',
  itemHeading: '담은 상품',
  comboDetail: '조합 상세 보기',
  soldOutHint: '비슷한 상품은 홈에서 검색해 담아주세요',
  order: '주문하기',
} as const;

export const CART_EMPTY_COPY = {
  title: '장바구니가 비어 있어요',
  description: 'AI 장보기로 담아 보세요',
  action: 'AI 장보기로 담기',
} as const;

export const CART_ERROR_COPY = {
  quantityUnsaved: '수량을 바꾸지 못해 결제하지 않았어요. 다시 시도해 주세요',
  title: '장바구니를 불러오지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  action: '다시 시도',
} as const;

const countLabel = (combos: number, items: number) =>
  [combos > 0 && `조합 ${combos}개`, items > 0 && `상품 ${items}개`].filter(Boolean).join('와 ');

export const CART_DELETE_COPY = {
  comboTitle: '조합을 삭제할까요?',
  comboDescription: (productCount: number) => `담긴 상품 ${productCount}개가 함께 빠져요`,
  selectedTitle: '선택한 항목을 삭제할까요?',
  selectedDescription: (combos: number, items: number) => `${countLabel(combos, items)}가 빠져요`,
  cancel: '취소',
  confirm: '삭제',
  itemDone: '상품을 삭제했어요',
  comboDone: '조합을 삭제했어요',
  selectedDone: '선택한 항목을 삭제했어요',
} as const;
