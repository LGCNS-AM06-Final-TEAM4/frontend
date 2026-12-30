import type { SearchSort } from '@/constants/search';

export interface ProductListFilter {
  feed?: 'popular' | 'taste';
  categoryId?: string | null;
  anchorProductId?: string | null;
  keyword?: string;
  sort?: string;
}

export interface HomeProductsFilter {
  sessionId: string;
  scopeGeneration: string;
  epoch: string;
  snapshotVersion: string;
  categoryId: string | null;
  anchorProductId: string | null;
}

export interface SearchResultsQueryKeyParams {
  keyword: string;
  sort: SearchSort;
}

export type MyPageSummarySection = 'combos' | 'orders' | 'wishes' | 'taste' | 'pantry';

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
    allergens: (keyword = '') => [...queryKeys.user.all, 'allergens', keyword] as const,
    summary: (section: MyPageSummarySection, mock?: string | null) =>
      mock
        ? ([...queryKeys.user.all, 'summary', section, mock] as const)
        : ([...queryKeys.user.all, 'summary', section] as const),
  },
  products: {
    all: ['products'] as const,
    list: (filter: ProductListFilter = {}) => [...queryKeys.products.all, 'list', filter] as const,
    detail: (productId: string) => [...queryKeys.products.all, 'detail', productId] as const,
    reviews: (productId: string) => [...queryKeys.products.all, 'reviews', productId] as const,
  },
  wishes: {
    all: ['wishes'] as const,
    list: (categoryId: string | null) => [...queryKeys.wishes.all, 'list', categoryId] as const,
    status: (productId: string) => ['wishes', 'status', productId] as const,
  },
  search: {
    all: ['search'] as const,
    recentKeywords: () => [...queryKeys.search.all, 'recent-keywords'] as const,
    popular: () => [...queryKeys.search.all, 'popular'] as const,
    autocomplete: (keyword: string) => [...queryKeys.search.all, 'autocomplete', keyword] as const,
    results: (params: SearchResultsQueryKeyParams) =>
      [...queryKeys.search.all, 'results', params] as const,
  },
  home: {
    all: ['home'] as const,
    categories: () => [...queryKeys.home.all, 'categories'] as const,
    session: () => [...queryKeys.home.all, 'session'] as const,
    cards: (sessionId: string, scopeGeneration: string) =>
      [...queryKeys.home.all, 'cards', sessionId, scopeGeneration] as const,
    unlockStatus: () => [...queryKeys.home.all, 'unlock-status'] as const,
    wishCount: () => [...queryKeys.home.all, 'wish-count'] as const,
    products: (filter: HomeProductsFilter) => [...queryKeys.home.all, 'products', filter] as const,
    summary: (preview?: string) => [...queryKeys.home.all, 'summary', preview] as const,
    reason: (productId: string, cardToken?: string) =>
      [...queryKeys.home.all, 'reason', productId, cardToken] as const,
  },
  aiCart: {
    all: ['ai-cart'] as const,
    concepts: () => [...queryKeys.aiCart.all, 'concepts'] as const,
    popular: () => [...queryKeys.aiCart.all, 'popular'] as const,
  },
  combos: {
    all: ['combos'] as const,
    list: () => [...queryKeys.combos.all, 'list'] as const,
    detail: (comboId: string) => [...queryKeys.combos.all, 'detail', comboId] as const,
    alternatives: (comboId: string, itemId: string, sort: string) =>
      [...queryKeys.combos.all, 'alternatives', comboId, itemId, sort] as const,
    search: (comboId: string, sectionId: string, query: string) =>
      [...queryKeys.combos.all, 'search', comboId, sectionId, query] as const,
  },
  cart: {
    all: ['cart'] as const,
    detail: () => [...queryKeys.cart.all, 'detail'] as const,
    count: () => [...queryKeys.cart.all, 'count'] as const,
  },
  orders: {
    all: ['orders'] as const,
    list: () => [...queryKeys.orders.all, 'list'] as const,
    detail: (orderId: string) => [...queryKeys.orders.all, 'detail', orderId] as const,
    create: () => [...queryKeys.orders.all, 'create'] as const,
  },
  pantry: {
    all: ['pantry'] as const,
    detail: () => [...queryKeys.pantry.all, 'detail'] as const,
    search: (query: string) => [...queryKeys.pantry.all, 'search', query] as const,
  },
  comboDetail: {
    all: ['combo-detail'] as const,
    detail: (comboId: string) => [...queryKeys.comboDetail.all, comboId] as const,
  },
  myCombos: {
    all: ['my-combos'] as const,
    saved: () => [...queryKeys.myCombos.all, 'saved'] as const,
    drafts: () => [...queryKeys.myCombos.all, 'drafts'] as const,
  },
};
