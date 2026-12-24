import { MOCK_CART } from '@/mocks/cart';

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

// TODO: cart-service 장바구니 조회 API(FN-CART-001) 나오면 api.get으로 교체
export const getCart = async ({ empty = false } = {}): Promise<Cart> => {
  await delay();
  return empty ? { combos: [], items: [] } : mockCart;
};

// TODO: cart-service 수량 변경 API(FN-CART-005) 나오면 api.patch로 교체
export const updateCartItemQuantity = async ({
  itemId,
  quantity,
}: {
  itemId: string;
  quantity: number;
}) => {
  await delay();
  mockCart = updateQuantity(mockCart, itemId, quantity);
};

// TODO: cart-service 삭제 API(FN-CART-006) 나오면 api.delete로 교체
export const removeCartLines = async ({
  comboIds = [],
  itemIds = [],
}: {
  comboIds?: string[];
  itemIds?: string[];
}) => {
  await delay();
  mockCart = removeItems(removeCombos(mockCart, comboIds), itemIds);
};
