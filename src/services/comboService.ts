import { ApiError } from '@/lib';
import { MOCK_COMBOS } from '@/mocks/combo';

export interface ComboProduct {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  allergen?: string;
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
}

export interface ComboDraft {
  title: string;
  budgetStep: number;
}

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
  return structuredClone(findCombo(comboId));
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
  combo.title = draft.title;
  combo.budgetStep = draft.budgetStep;
  combo.totalPrice = combo.budgetSteps[draft.budgetStep];
  combo.version += 1;
  return structuredClone(combo);
};

// TODO: combination-service 내 조합 저장 API(FN-CMB-027) 나오면 api.post로 교체
export const saveToMyCombos = async (comboId: string) => {
  await delay();
  findCombo(comboId).savedToMyCombos = true;
};

// TODO: 2.9.17 cartService 머지 후 장바구니 담기 API로 교체
export const addComboToCart = async (comboId: string) => {
  await delay();
  findCombo(comboId);
};

// TODO: 2.9.18 orderService 머지 후 바로 구매 API로 교체
export const buyCombo = async (comboId: string) => {
  await delay();
  findCombo(comboId);
  return { orderId: `mock-${Date.now()}` };
};
