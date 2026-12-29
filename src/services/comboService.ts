import { ApiError } from '@/lib';
import { MOCK_ALTERNATIVES, MOCK_COMBOS, MOCK_COMPOSITIONS, MOCK_SEARCH_POOL } from '@/mocks/combo';
import {
  addMockMyCombo,
  isDeletedMockMyCombo,
  isMockMyCombo,
  withMockImageFallbacks,
} from './comboDetailService';

export interface ComboProduct {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  allergen?: string;
  removed?: boolean;
}

export interface ComboSection {
  id: string;
  label: string;
  title: string;
  items: ComboProduct[];
  addLabel: 'ingredient' | 'product';
}

export interface Combo {
  id: string;
  title: string;
  image?: string;
  version: number;
  savedToMyCombos: boolean;
  totalPrice: number;
  budgetSteps: number[];
  budgetStep: number;
  reason: string;
  sections: ComboSection[];
  pantryExcluded: string[];
  updatedAt: string;
  expiresAt: string;
}

export interface DraftCombo {
  id: string;
  title: string;
  image?: string | null;
  fallbackImageUrl: string | null;
  itemCount: number;
  totalPrice: number;
  updatedAt: string;
  expiresAt: string;
}

export interface ComboDraftSection {
  id: string;
  items: ComboProduct[];
}

export interface ComboDraft {
  title: string;
  budgetStep: number;
  sections: ComboDraftSection[];
}

export interface ComboCandidate {
  productId: string;
  name: string;
  image?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  allergen?: string;
}

export interface ComboAlternatives {
  category: string;
  items: ComboCandidate[];
}

export type AlternativeSort = 'popular' | 'price';

export const sumItems = (sections: ComboDraftSection[]) =>
  sections
    .flatMap(({ items }) => items)
    .reduce((sum, { price, quantity, removed }) => (removed ? sum : sum + price * quantity), 0);

export const activeProductIds = (sections: ComboDraftSection[]) =>
  sections.flatMap(({ items }) =>
    items.filter(({ removed }) => !removed).map(({ productId }) => productId),
  );

const MOCK_DELAY = 400;

const mockCombos = new Map(MOCK_COMBOS.map((combo) => [combo.id, structuredClone(combo)]));
let conflictOnce = false;

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

const findCombo = (comboId: string) => {
  const combo = mockCombos.get(comboId);
  if (!combo) throw new ApiError('COMBO_NOT_FOUND', '조합을 찾을 수 없어요', 404);
  return combo;
};

// TODO: combination-service 조합 조회 API(FN-CMB-019) 나오면 api.get으로 교체
export const getCombo = async (comboId: string): Promise<Combo> => {
  await delay();
  const combo = findCombo(comboId);
  combo.savedToMyCombos = combo.savedToMyCombos && isMockMyCombo(comboId);
  return structuredClone(combo);
};

// TODO: 임시 저장 목록 API(ORD-023) 나오면 api.get과 커서 페이지네이션으로 교체
export const getDraftCombos = async ({
  empty = false,
  fail = false,
  imageFallback = false,
} = {}): Promise<DraftCombo[]> => {
  await delay();
  if (fail) throw new ApiError('DRAFT_COMBOS_FAILED', '임시 저장한 조합을 불러오지 못했어요', 500);
  if (empty) return [];
  const now = Date.now();
  const drafts = [...mockCombos.values()]
    .filter(
      ({ id, expiresAt, savedToMyCombos }) =>
        !(savedToMyCombos && isMockMyCombo(id)) &&
        !isDeletedMockMyCombo(id) &&
        Date.parse(expiresAt) > now,
    )
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .map(({ id, title, image, sections, updatedAt, expiresAt }) => ({
      id,
      title,
      image,
      fallbackImageUrl:
        sections.flatMap(({ items }) => items).find(({ image, removed }) => image && !removed)
          ?.image ?? null,
      itemCount: activeProductIds(sections).length,
      totalPrice: sumItems(sections),
      updatedAt,
      expiresAt,
    }));
  return imageFallback ? withMockImageFallbacks(drafts) : drafts;
};

// TODO: combination-service 조합 수정 API(FN-CMB-020, PUT) 나오면 교체, 금액 단계를 바꾸면 서버가 구성을 다시 짠다고 가정
export const updateCombo = async (
  comboId: string,
  draft: ComboDraft & { version: number },
  { mock }: { mock?: 'save-error' | 'conflict' | null } = {},
): Promise<Combo> => {
  await delay();
  if (mock === 'save-error') throw new ApiError('INTERNAL_ERROR', '저장하지 못했어요', 500);
  const combo = findCombo(comboId);
  if (mock === 'conflict' && !conflictOnce) {
    conflictOnce = true;
    combo.version += 1;
    combo.title = `${combo.title} (다른 기기)`;
  }
  if (draft.version !== combo.version) {
    throw new ApiError('COMBO_VERSION_CONFLICT', '다른 곳에서 먼저 바뀌었어요', 409);
  }
  const recomposed = draft.budgetStep !== combo.budgetStep;
  const composition = MOCK_COMPOSITIONS[comboId]?.[draft.budgetStep];
  if (recomposed && !composition) {
    throw new ApiError('COMBO_BUDGET_UNAVAILABLE', '이 금액으로는 조합을 만들 수 없어요', 400);
  }
  combo.title = draft.title;
  combo.budgetStep = draft.budgetStep;
  combo.sections = combo.sections.map((section) => ({
    ...section,
    items:
      (recomposed
        ? composition?.[section.id]
        : draft.sections.find(({ id }) => id === section.id)?.items) ?? section.items,
  }));
  combo.totalPrice = sumItems(combo.sections);
  combo.version += 1;
  combo.updatedAt = new Date().toISOString();
  return structuredClone(combo);
};

// TODO: combination-service 대체 상품 API(FN-CMB-022) 나오면 api.get으로 교체
export const getAlternatives = async (
  productId: string,
  sort: AlternativeSort,
): Promise<ComboAlternatives> => {
  await delay();
  const found = Object.values(MOCK_ALTERNATIVES).find(({ items }) =>
    items.some((candidate) => candidate.productId === productId),
  ) ?? { category: '', items: [] };
  const items =
    sort === 'price'
      ? [...found.items].sort((a, b) => a.price - b.price)
      : [...found.items].sort((a, b) => b.reviewCount - a.reviewCount);
  return { category: found.category, items };
};

// TODO: product-service 상품 검색 API(FN-CMB-024) 나오면 api.get으로 교체
export const searchProducts = async (query: string): Promise<ComboCandidate[]> => {
  await delay();
  const keyword = query.trim();
  return MOCK_SEARCH_POOL.filter(({ name }) => name.includes(keyword));
};

// TODO: combination-service 내 조합 저장 API(FN-CMB-027) 나오면 api.post로 교체
export const saveToMyCombos = async (comboId: string) => {
  await delay();
  const combo = findCombo(comboId);
  combo.savedToMyCombos = true;
  addMockMyCombo({
    id: combo.id,
    title: combo.title,
    image: combo.image,
    isMine: true,
    shared: false,
    hashtags: [],
    likeCount: 0,
    liked: false,
    bookmarked: false,
    items: combo.sections
      .flatMap(({ items }) => items)
      .filter(({ removed }) => !removed)
      .map(({ id, productId, name, price, quantity, image }) => ({
        id,
        productId,
        name,
        price,
        quantity,
        image,
      })),
  });
};

// TODO: 2.9.17 cartService 머지 후 장바구니 담기 API로 교체
const assertNotEmpty = (combo: Combo) => {
  if (activeProductIds(combo.sections).length === 0) {
    throw new ApiError('COMBO_EMPTY', '담긴 상품이 없어요', 400);
  }
};

export const addComboToCart = async (comboId: string) => {
  await delay();
  assertNotEmpty(findCombo(comboId));
};

// TODO: 2.9.18 orderService 머지 후 바로 구매 API로 교체
export const buyCombo = async (comboId: string) => {
  await delay();
  assertNotEmpty(findCombo(comboId));
  return { orderId: `mock-${Date.now()}` };
};
