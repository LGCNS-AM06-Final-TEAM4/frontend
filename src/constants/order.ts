export const CART_ADDED_COPY = {
  title: '장바구니에 담았어요',
  action: '장바구니로 이동',
  description: (title: string, count: number) => `${title} / ${count}개`,
} as const;

export type OrderKind = 'combo' | 'general';

export const ORDER_COMPLETE_COPY: Record<
  OrderKind,
  { title: string; description: string; action: string }
> = {
  combo: {
    title: '결제 완료!',
    description: '마이 › 나만의 조합에 저장됐어요',
    action: '나만의 조합 보기',
  },
  general: {
    title: '결제 완료!',
    description: '주문 내역에서 확인할 수 있어요',
    action: '주문 내역 보기',
  },
};
