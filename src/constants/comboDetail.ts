export const COMBO_DETAIL_COPY = {
  items: '담긴 상품',
  total: '합계',
  soldOutExcluded: (count: number) => `품절 ${count}개는 합계에서 빠졌어요`,
  addToCart: '장바구니 담기',
  like: '좋아요',
  bookmark: '저장',
  remove: '조합 삭제',
  share: '공유하기',
  paid: (date: string) => `${date} 결제`,
  loadError: '조합을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const COMBO_DELETE_COPY = {
  title: '조합을 삭제할까요?',
  created: '나만의 조합에서 사라져요',
  paid: '주문 내역은 남아 있어요',
  shared: '커뮤니티 글은 남아 있어요',
  cancel: '취소',
  confirm: '삭제',
} as const;

export const COMBO_DETAIL_TOAST_COPY = {
  bookmarked: '저장했어요',
  likeFailed: '좋아요를 반영하지 못했어요',
  bookmarkFailed: '저장하지 못했어요',
  addToCartFailed: '장바구니에 담지 못했어요',
  deleted: '조합을 삭제했어요',
  deleteFailed: '삭제하지 못했어요',
} as const;
