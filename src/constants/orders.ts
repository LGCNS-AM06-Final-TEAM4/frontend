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

export const ORDER_DETAIL_COPY = {
  title: '주문 상세',
  orderedOn: (date: string) => `${date} 주문`,
  items: '주문한 상품',
  quantity: (count: number) => `${count}개`,
  payment: '결제 정보',
  itemsAmount: '상품 금액',
  shipping: '배송비',
  method: '결제 수단',
  mockPayment: '모의 결제',
  paidAmount: '결제 금액',
  delete: '주문 내역 삭제',
  review: '구매 리뷰',
  loadError: '주문 정보를 불러오지 못했어요',
  notFound: '주문을 찾을 수 없어요',
  goOrders: '주문 내역 보기',
  retry: '다시 시도',
} as const;

export const PREPARING_MODAL_COPY = {
  title: '기능을 준비 중이에요',
  description: '조금만 기다려 주세요',
  confirm: '확인',
} as const;

export const REORDER_COPY = {
  label: (name: string) => `${name} 다시 담기`,
  added: '장바구니에 담았어요',
  addedWithSoldOut: (count: number) => `품절 상품 ${count}개도 함께 담겼어요`,
  view: '보기',
  failed: '장바구니에 담지 못했어요',
} as const;
