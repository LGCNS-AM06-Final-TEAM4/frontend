import { api } from '@/lib';
import { removeCartLines } from '@/services/cartService';

export interface OrderItem {
  cartItemId: string;
  quantity: number;
}

export interface OrderResult {
  orderId: string;
}

const MOCK_DELAY = 500;

// TODO: order-service 바로 구매 API(FN-CART-008) 나오면 api.post로 교체, 주문한 상품은 서버가 장바구니에서 뺀다고 가정
export const createOrder = async (items: OrderItem[]): Promise<OrderResult> => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  await removeCartLines({ itemIds: items.map(({ cartItemId }) => cartItemId) });
  return { orderId: `mock-${Date.now()}` };
};

export interface DirectCheckoutRequest {
  combinationId: string;
  allergyWarningConfirmed?: boolean;
}

export interface ExcludedItem {
  productId: string;
  skuId: string;
  quantity: number;
  reasonCode: string;
}

export interface DirectCheckoutResponse {
  orderId: string;
  orderedAt: string;
  paidAmount: number;
  excludedItems: ExcludedItem[];
  purchaseCombinationId: string;
}

export const checkoutDirect = (request: DirectCheckoutRequest, idempotencyKey: string) =>
  api.post<DirectCheckoutResponse>('/v1/orders/direct', request, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
