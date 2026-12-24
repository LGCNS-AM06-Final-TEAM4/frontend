export interface ProductListFilter {
  feed?: 'popular' | 'taste';
  category?: string;
  keyword?: string;
  sort?: string;
}

export const queryKeys = {
  onboarding: {
    all: ['onboarding'] as const,
    options: () => [...queryKeys.onboarding.all, 'options'] as const,
    allergens: (keyword = '') => [...queryKeys.onboarding.all, 'allergens', keyword] as const,
  },
  user: {
    all: ['user'] as const,
    me: () => [...queryKeys.user.all, 'me'] as const,
    taste: () => [...queryKeys.user.all, 'taste'] as const,
  },
  products: {
    all: ['products'] as const,
    list: (filter: ProductListFilter = {}) => [...queryKeys.products.all, 'list', filter] as const,
    detail: (productId: string) => [...queryKeys.products.all, 'detail', productId] as const,
  },
  aiCart: {
    all: ['ai-cart'] as const,
    concepts: () => [...queryKeys.aiCart.all, 'concepts'] as const,
  },
  combos: {
    all: ['combos'] as const,
    list: () => [...queryKeys.combos.all, 'list'] as const,
    detail: (comboId: string) => [...queryKeys.combos.all, 'detail', comboId] as const,
    alternatives: (productId: string, sort: string) =>
      [...queryKeys.combos.all, 'alternatives', productId, sort] as const,
    search: (query: string) => [...queryKeys.combos.all, 'search', query] as const,
  },
  cart: {
    all: ['cart'] as const,
    detail: () => [...queryKeys.cart.all, 'detail'] as const,
  },
  orders: {
    all: ['orders'] as const,
    list: () => [...queryKeys.orders.all, 'list'] as const,
    detail: (orderId: string) => [...queryKeys.orders.all, 'detail', orderId] as const,
    create: () => [...queryKeys.orders.all, 'create'] as const,
  },
};
