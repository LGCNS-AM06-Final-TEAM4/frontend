import { infiniteQueryOptions } from '@tanstack/react-query';
import { ORDER_HISTORY_PAGE_SIZE } from '@/constants/orders';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { api, ApiError, CLIENT_ERROR_CODE, queryKeys } from '@/lib';
import { DEFAULT_MESSAGE } from '@/lib/apiError';
import { addMockReorderLines, removeCartLines } from '@/services/cartService';
import { useAuthStore } from '@/stores/useAuthStore';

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

export interface OrderDetailItem {
  productId: string;
  skuId: string;
  name: string;
  optionName: string | null;
  imageUrl: string | null;
  price: number;
  quantity: number;
  amount: number;
}

export interface OrderDetail {
  orderId: string;
  orderedAt: string;
  status: 'PAID';
  orderType: OrderType;
  paidAmount: number;
  items: OrderDetailItem[];
  purchasedCombinations: { purchaseCombinationId: string; title: string }[];
}

export const orderDetailQueryOptions = (orderId: string) => ({
  queryKey: [...queryKeys.orders.detail(orderId), orderMockScenario()] as const,
  queryFn: () => getOrderDetail(orderId),
});

export const getOrderDetail = async (orderId: string): Promise<OrderDetail> => {
  if (!isOrderHistoryMock()) {
    return api.get<OrderDetail>(`/v1/orders/${encodeURIComponent(orderId)}`);
  }
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  if (orderMockScenario() === 'error') {
    throw new ApiError('INTERNAL_ERROR', '주문 정보를 불러오지 못했어요', 500);
  }
  const { MOCK_ORDER_DETAILS } = await import('@/mocks/orders');
  const detail = MOCK_ORDER_DETAILS[orderId];
  if (!detail) throw new ApiError('ORDER_NOT_FOUND', '주문을 찾을 수 없어요', 404);
  return structuredClone(detail);
};

export interface ReorderResult {
  addedItemCount: number;
  addedCombinationCount: number;
  soldOutCount: number;
  cartCount: number;
}

export const reorder = async (orderId: string): Promise<ReorderResult> => {
  if (!isOrderHistoryMock()) {
    return api.post<ReorderResult>(`/v1/orders/${encodeURIComponent(orderId)}/reorder`);
  }
  const session = useAuthStore.getState().sessionGeneration;
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  if (orderMockScenario() === 'reorder-error') {
    throw new ApiError('SERVICE_UNAVAILABLE', '장바구니에 담지 못했어요', 503);
  }
  const [
    { MOCK_ORDER_DETAILS, MOCK_ORDER_HISTORY, MOCK_REORDER_SOLD_OUT },
    { MOCK_COMBO_DETAILS },
  ] = await Promise.all([import('@/mocks/orders'), import('@/mocks/comboDetail')]);
  const order = MOCK_ORDER_HISTORY.find((item) => item.orderId === orderId);
  if (!order) throw new ApiError('ORDER_NOT_FOUND', '주문을 찾을 수 없어요', 404);
  const toLine = ({ productId, name, price, quantity }: OrderDetailItem) => ({
    productId,
    name,
    price,
    quantity,
  });
  const combination = order.orderType === 'COMBINATION';
  const comboDetail = combination
    ? MOCK_COMBO_DETAILS.find(({ id }) => id === order.purchaseCombinationIds[0])
    : undefined;
  const items = combination ? [] : (MOCK_ORDER_DETAILS[orderId]?.items ?? []).map(toLine);
  if (useAuthStore.getState().sessionGeneration !== session) {
    throw new ApiError(
      CLIENT_ERROR_CODE.SESSION_CHANGED,
      DEFAULT_MESSAGE[CLIENT_ERROR_CODE.SESSION_CHANGED],
    );
  }
  const cartCount = addMockReorderLines({
    items,
    combo: comboDetail && {
      comboId: comboDetail.id,
      title: order.representativeName,
      author: '',
      items: comboDetail.items.map(({ productId, name, price, quantity, image }) => ({
        productId,
        name,
        price,
        quantity,
        image,
      })),
    },
  });
  return {
    addedItemCount: items.length,
    addedCombinationCount: comboDetail ? 1 : 0,
    soldOutCount: MOCK_REORDER_SOLD_OUT[orderId] ?? 0,
    cartCount,
  };
};
