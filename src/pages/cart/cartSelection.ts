import type { CheckboxState } from '@/components/Checkbox';
import type { Cart, CartProduct } from '@/services/cartService';

export interface CartLine {
  id: string;
  products: CartProduct[];
}

export const toLines = (cart: Cart): CartLine[] => [
  ...cart.combos.map((combo) => ({ id: combo.id, products: combo.items })),
  ...cart.items.map((item) => ({ id: item.id, products: [item] })),
];

export const sumPrice = (products: CartProduct[]) =>
  products.reduce(
    (sum, { price, quantity, soldOut }) => (soldOut ? sum : sum + price * quantity),
    0,
  );

export const summarize = (cart: Cart, deselected: ReadonlySet<string>) => {
  const lines = toLines(cart);
  const selected = lines.filter(({ id }) => !deselected.has(id));
  const products = selected.flatMap((line) => line.products);
  const allState: CheckboxState =
    selected.length === 0 ? false : selected.length === lines.length ? true : 'mixed';

  return {
    total: lines.reduce((sum, line) => sum + line.products.length, 0),
    selectedCount: products.length,
    orderableCount: products.filter(({ soldOut }) => !soldOut).length,
    orderItems: products
      .filter(({ soldOut }) => !soldOut)
      .map(({ id, quantity }) => ({ cartItemId: id, quantity })),
    selectedPrice: sumPrice(products),
    selectedIds: selected.map(({ id }) => id),
    allState,
  };
};

export const formatPrice = (price: number) => `${price.toLocaleString('ko-KR')}원`;
