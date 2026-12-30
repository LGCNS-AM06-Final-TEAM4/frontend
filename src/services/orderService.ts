import { infiniteQueryOptions } from '@tanstack/react-query';
import { ORDER_HISTORY_PAGE_SIZE } from '@/constants/orders';
import { api, ApiError, queryKeys } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { removeCartLines } from '@/services/cartService';

export interface OrderItem {
  cartItemId: string;
  quantity: number;
}

export interface OrderResult {
  orderId: string;
}

const MOCK_DELAY = 500;

export interface CartSelection {
  cartItemIds: string[];
  cartCombinationIds: string[];
}

export const createOrder = async (
  items: OrderItem[],
  selection: CartSelection,
): Promise<OrderResult> => {
  if (!isOrderHistoryMock()) {
    return api.post<OrderResult>('/v1/orders', selection, {
      headers: { 'Idempotency-Key': generateIdempotencyKey() },
    });
  }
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

export type OrderType = 'PRODUCTS' | 'COMBINATION';

export interface OrderHistoryItem {
  orderId: string;
  orderedAt: string;
  status: 'PAID';
  paidAmount: number;
  itemCount: number;
  representativeName: string;
  thumbnailUrl: string | null;
  fallbackImageUrl: string | null;
  orderType: OrderType;
  purchaseCombinationIds: string[];
}

export interface OrderHistoryPage {
  items: OrderHistoryItem[];
  nextCursor: string | null;
  hasNext: boolean;
}

const orderMockScenario = () => {
  if (!import.meta.env.DEV) return null;
  return new URLSearchParams(window.location.search).get('mock');
};

const isOrderHistoryMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' || orderMockScenario() !== null;

export const getOrderHistory = async (cursor: string | null): Promise<OrderHistoryPage> => {
  if (!isOrderHistoryMock()) {
    return api.get<OrderHistoryPage>('/v1/orders', {
      params: { cursor: cursor ?? undefined, size: ORDER_HISTORY_PAGE_SIZE },
    });
  }
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  const scenario = orderMockScenario();
  if (scenario === 'error')
    throw new ApiError('INTERNAL_ERROR', '주문 내역을 불러오지 못했어요', 500);
  const { MOCK_ORDER_HISTORY } = await import('@/mocks/orders');
  return {
    items: scenario === 'empty' ? [] : MOCK_ORDER_HISTORY,
    nextCursor: null,
    hasNext: false,
  };
};

export const orderHistoryQueryOptions = () =>
  infiniteQueryOptions({
    queryKey: [...queryKeys.orders.list(), orderMockScenario()] as const,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => getOrderHistory(pageParam),
    getNextPageParam: (page) => (page.hasNext && page.nextCursor ? page.nextCursor : undefined),
    staleTime: 0,
  });
