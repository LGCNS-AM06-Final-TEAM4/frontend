export const ORDER_HISTORY_COPY = {
  title: '주문 내역',
  status: { PAID: '결제완료' },
  summary: (count: number, price: string) => `상품 ${count}개 / ${price}`,
  detail: '주문 상세',
  emptyTitle: '아직 주문한 내역이 없어요',
  emptyDescription: '주문하면 여기에 쌓여요',
  goShopping: '장보러 가기',
  loadError: '주문 내역을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const ORDER_HISTORY_PAGE_SIZE = 20;
