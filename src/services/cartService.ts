import { api, ApiError, CLIENT_ERROR_CODE } from '@/lib';
import { DEFAULT_MESSAGE } from '@/lib/apiError';
import { MOCK_CART } from '@/mocks/cart';
import { getProductDetail, USE_PRODUCT_MOCK } from '@/services/productService';
import { useAuthStore } from '@/stores/useAuthStore';

export interface CartProduct {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  soldOut: boolean;
  image?: string;
}

export interface CartCombo {
  id: string;
  comboId: string;
  detailRef?: { type: 'SAVED' | 'PURCHASED' | 'FEED'; id: string };
  title: string;
  author: string;
  items: CartProduct[];
}

export interface Cart {
  combos: CartCombo[];
  items: CartProduct[];
}

const MOCK_DELAY = 300;

let mockCart: Cart = structuredClone(MOCK_CART);

useAuthStore.subscribe((state, prev) => {
  if (state.sessionGeneration !== prev.sessionGeneration) mockCart = structuredClone(MOCK_CART);
});

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

const mapProducts = (cart: Cart, map: (items: CartProduct[]) => CartProduct[]): Cart => ({
  combos: cart.combos.map((combo) => ({ ...combo, items: map(combo.items) })),
  items: map(cart.items),
});

export const updateQuantity = (cart: Cart, itemId: string, quantity: number): Cart =>
  mapProducts(cart, (items) =>
    items.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
  );

// TODO: 조합의 마지막 상품을 지우면 조합도 빠진다고 가정함, 장바구니 API 명세 나오면 서버 동작과 맞추기
export const removeItems = (cart: Cart, itemIds: string[]): Cart => {
  const next = mapProducts(cart, (items) => items.filter((item) => !itemIds.includes(item.id)));
  return { ...next, combos: next.combos.filter((combo) => combo.items.length > 0) };
};

const mergeBack = <T extends { id: string }>(
  now: T[],
  before: T[],
  restore: (item: T) => T | null,
): T[] => {
  const result = [...now];
  const has = (id: string) => result.some((item) => item.id === id);
  before.forEach((item, index) => {
    if (has(item.id)) return;
    const restored = restore(item);
    if (!restored) return;
    const after = before
      .slice(0, index)
      .reverse()
      .find((prev) => has(prev.id));
    const next = before.slice(index + 1).find((later) => has(later.id));
    const indexOf = (id: string) => result.findIndex((entry) => entry.id === id);
    const at = after ? indexOf(after.id) + 1 : next ? indexOf(next.id) : result.length;
    result.splice(at, 0, restored);
  });
  return result;
};

export const restoreLines = (
  current: Cart,
  previous: Cart,
  { comboIds = [], itemIds = [] }: { comboIds?: string[]; itemIds?: string[] },
): Cart => {
  const restoreItem = (item: CartProduct) => (itemIds.includes(item.id) ? item : null);
  const combos = mergeBack(current.combos, previous.combos, (combo) => {
    if (comboIds.includes(combo.id)) return combo;
    const items = combo.items.filter(({ id }) => itemIds.includes(id));
    return items.length > 0 ? { ...combo, items } : null;
  }).map((combo) => {
    const before = previous.combos.find(({ id }) => id === combo.id);
    return before ? { ...combo, items: mergeBack(combo.items, before.items, restoreItem) } : combo;
  });

  return { combos, items: mergeBack(current.items, previous.items, restoreItem) };
};

export const removeCombos = (cart: Cart, comboIds: string[]): Cart => ({
  ...cart,
  combos: cart.combos.filter((combo) => !comboIds.includes(combo.id)),
});

const isCartMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

interface CartItemDto {
  cartItemId: string;
  productId: string;
  name: string;
  imageUrl: string | null;
  price: number | null;
  discountPrice: number | null;
  quantity: number;
  soldOut: boolean;
}

interface CartDto {
  combinations: {
    cartCombinationId: string;
    sourceId: string;
    detailRef: { type: 'SAVED' | 'PURCHASED' | 'FEED'; id: string } | null;
    title: string;
    authorNickname: string | null;
    items: CartItemDto[];
  }[];
  items: CartItemDto[];
}

const toCartProduct = (item: CartItemDto): CartProduct => ({
  id: item.cartItemId,
  productId: item.productId,
  name: item.name,
  price: item.discountPrice ?? item.price ?? 0,
  quantity: item.quantity,
  soldOut: item.soldOut,
  image: item.imageUrl ?? undefined,
});

export const getCartCount = async (): Promise<number> => {
  if (!isCartMock()) return (await api.get<{ count: number }>('/v1/cart/count')).count;
  await delay();
  return mockCart.combos.length + mockCart.items.length;
};

export const getCart = async ({ empty = false } = {}): Promise<Cart> => {
  if (!isCartMock()) {
    const cart = await api.get<CartDto>('/v1/cart');
    return {
      combos: cart.combinations.map((combo) => ({
        id: combo.cartCombinationId,
        comboId: combo.sourceId,
        detailRef: combo.detailRef ?? undefined,
        title: combo.title,
        author: combo.authorNickname ?? '',
        items: combo.items.map(toCartProduct),
      })),
      items: cart.items.map(toCartProduct),
    };
  }
  await delay();
  return empty ? { combos: [], items: [] } : mockCart;
};

export const updateCartItemQuantity = async ({
  itemId,
  quantity,
}: {
  itemId: string;
  quantity: number;
}) => {
  if (!isCartMock()) {
    await api.patch(`/v1/cart/items/${encodeURIComponent(itemId)}`, { quantity });
    return;
  }
  await delay();
  mockCart = updateQuantity(mockCart, itemId, quantity);
};

export const removeCartLines = async ({
  comboIds = [],
  itemIds = [],
}: {
  comboIds?: string[];
  itemIds?: string[];
}) => {
  if (!isCartMock()) {
    for (const id of comboIds) {
      await api.delete(`/v1/cart/combinations/${encodeURIComponent(id)}`);
    }
    for (const id of itemIds) {
      await api.delete(`/v1/cart/items/${encodeURIComponent(id)}`);
    }
    return;
  }
  await delay();
  mockCart = removeItems(removeCombos(mockCart, comboIds), itemIds);
};

export interface AddCartItemRequest {
  productId: string;
  // 옵션이 하나면 생략, 서버가 기본 SKU로 채움
  skuId?: string;
  quantity?: number;
}

export interface AddCartItemResponse {
  cartItemId: string;
  productId: string;
  skuId: string;
  quantity: number;
  cartCount: number;
}

const MAX_QUANTITY = 99;

const addMockCartItem = async ({
  productId,
  skuId = productId,
  quantity = 1,
}: AddCartItemRequest): Promise<AddCartItemResponse> => {
  const { name, discountPrice, imageUrls, soldOut } = await getProductDetail(productId);
  if (soldOut) throw new ApiError('PRODUCT_SOLD_OUT', '품절된 상품이에요', 409);
  if (soldOut === null || discountPrice === null)
    throw new ApiError('PRODUCT_NOT_READY', '상품 정보를 확인하지 못했어요', 503);
  const id = `item-${skuId}`;
  const total = (mockCart.items.find((item) => item.id === id)?.quantity ?? 0) + quantity;
  if (total > MAX_QUANTITY)
    throw new ApiError('QUANTITY_ABOVE_MAX', '한 상품은 99개까지 담을 수 있어요', 400);
  const added = { id, productId, name, price: discountPrice, soldOut, image: imageUrls[0] };
  mockCart = {
    ...mockCart,
    items: [{ ...added, quantity: total }, ...mockCart.items.filter((item) => item.id !== id)],
  };
  const cartCount = mockCart.combos.length + mockCart.items.length;
  return { cartItemId: id, productId, skuId, quantity: total, cartCount };
};

export interface AddCartCombinationRequest {
  sourceType: 'AI_COMBINATION' | 'FEED' | 'SAVED_COMBINATION' | 'PURCHASED_COMBINATION';
  sourceId: string;
  allergyWarningConfirmed?: boolean;
}

export interface AddCartCombinationResponse {
  cartCombinationId: string;
  title: string;
  itemCount: number;
  cartCount: number;
}

export const addCartCombination = (request: AddCartCombinationRequest) =>
  api.post<AddCartCombinationResponse>('/v1/cart/combinations', request);

// TODO: 실API(addCartCombination)만 쓰게 되면 지우기
export const addMockCartCombination = async ({
  comboId,
  title,
  author,
  items,
}: {
  comboId: string;
  title: string;
  author: string;
  items: Omit<CartProduct, 'id' | 'soldOut'>[];
}): Promise<AddCartCombinationResponse> => {
  const session = useAuthStore.getState().sessionGeneration;
  await delay();
  if (useAuthStore.getState().sessionGeneration !== session) {
    throw new ApiError(
      CLIENT_ERROR_CODE.SESSION_CHANGED,
      DEFAULT_MESSAGE[CLIENT_ERROR_CODE.SESSION_CHANGED],
    );
  }
  const cartCombinationId = `cc-${comboId}-${Date.now()}`;
  const combo: CartCombo = {
    id: cartCombinationId,
    comboId,
    title,
    author,
    items: items.map((item) => ({
      ...item,
      id: `${cartCombinationId}-${item.productId}`,
      soldOut: false,
    })),
  };
  mockCart = { ...mockCart, combos: [combo, ...mockCart.combos] };
  return {
    cartCombinationId,
    title,
    itemCount: combo.items.length,
    cartCount: mockCart.combos.length + mockCart.items.length,
  };
};

// TODO: 다시 담기 실API(ORD-003)만 쓰게 되면 지우기
export const addMockReorderLines = ({
  items,
  combo,
}: {
  items: Omit<CartProduct, 'id' | 'soldOut'>[];
  combo?: Omit<CartCombo, 'id' | 'items'> & { items: Omit<CartProduct, 'id' | 'soldOut'>[] };
}) => {
  const merged = items.reduce((cart, item) => {
    const id = `item-${item.productId}`;
    const quantity = (cart.find((line) => line.id === id)?.quantity ?? 0) + item.quantity;
    return [
      { ...item, id, quantity: Math.min(quantity, MAX_QUANTITY), soldOut: false },
      ...cart.filter((line) => line.id !== id),
    ];
  }, mockCart.items);
  const cartCombinationId = combo && `cc-${combo.comboId}-${Date.now()}`;
  mockCart = {
    combos: combo
      ? [
          {
            ...combo,
            id: cartCombinationId ?? '',
            items: combo.items.map((item) => ({
              ...item,
              id: `${cartCombinationId}-${item.productId}`,
              soldOut: false,
            })),
          },
          ...mockCart.combos,
        ]
      : mockCart.combos,
    items: merged,
  };
  return mockCart.combos.length + mockCart.items.length;
};

export const addCartItem = (request: AddCartItemRequest) =>
  USE_PRODUCT_MOCK
    ? addMockCartItem(request)
    : api.post<AddCartItemResponse>('/v1/cart/items', request);
