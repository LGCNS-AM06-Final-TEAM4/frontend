import { COMBO_EDIT_COPY, COMBO_WARNING_COPY } from '@/constants/aiCombo';
import { api, ApiError } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import type {
  AlternativeSort,
  Combo,
  ComboAlternatives,
  ComboCandidate,
  ComboDraft,
  ComboProduct,
  ComboSection,
} from '@/services/comboService';

type Warning = 'ALLERGY' | 'CANNOT_EAT';
type SectionCode = 'MAIN' | 'SIDE';

interface CombinationItem {
  itemId: string;
  productId: string;
  name: string;
  imageUrl: string | null;
  price: number | null;
  discountPrice: number;
  quantity: number;
  soldOut: boolean;
  warnings: Warning[];
  allergyNames?: string[];
}

interface SliderLevel {
  level: number;
  includedItemIds: string[];
  totalAmount: number;
  reasonMessage?: string | null;
}

interface CombinationDetail {
  combinationId: string;
  title: string;
  imageUrl: string | null;
  saved: boolean;
  version: number;
  draftSavedAt: string;
  totalAmount: number;
  sliderLevel: number;
  sliderLevels: SliderLevel[];
  mainItems: CombinationItem[];
  sideItems: CombinationItem[];
  excludedItems: CombinationItem[];
  pantryExcludedIngredients: string[];
  sideRecommendations?: { itemId: string; reasonMessage: string }[];
}

interface CandidateDto {
  productId: string;
  name: string;
  imageUrl?: string | null;
  price?: number | null;
  discountPrice?: number | null;
  rating?: number | null;
  reviewCount?: number | null;
  warnings?: Warning[];
  allergyNames?: string[];
}

const SECTION_ID: Record<SectionCode, string> = { MAIN: 'main', SIDE: 'side' };
const SORT: Record<AlternativeSort, 'POPULAR' | 'PRICE_ASC'> = {
  popular: 'POPULAR',
  price: 'PRICE_ASC',
};

const base = (combinationId: string) => `/v1/combinations/${encodeURIComponent(combinationId)}`;
const ifMatch = (version: number) => ({ 'If-Match': String(version) });

const warningLabel = ({
  warnings = [],
  allergyNames,
}: Pick<CombinationItem, 'allergyNames'> & { warnings?: Warning[] }) => {
  if (warnings.includes('ALLERGY')) return allergyNames?.join(', ') || COMBO_WARNING_COPY.allergy;
  if (warnings.includes('CANNOT_EAT')) return COMBO_WARNING_COPY.cannotEat;
  return undefined;
};

const toProduct = (item: CombinationItem, removed = false): ComboProduct => ({
  id: item.itemId,
  productId: item.productId,
  name: item.name,
  price: item.discountPrice,
  quantity: item.quantity,
  image: item.imageUrl ?? undefined,
  allergen: warningLabel(item),
  removed,
});

const toCandidate = (candidate: CandidateDto): ComboCandidate => {
  const price = candidate.discountPrice ?? candidate.price ?? 0;
  return {
    productId: candidate.productId,
    name: candidate.name,
    image: candidate.imageUrl ?? undefined,
    price,
    originalPrice: candidate.price && candidate.price > price ? candidate.price : undefined,
    rating: candidate.rating ?? 0,
    reviewCount: candidate.reviewCount ?? 0,
    allergen: warningLabel(candidate),
  };
};

const toCombo = (detail: CombinationDetail): Combo => {
  const levels = [...detail.sliderLevels].sort((a, b) => a.level - b.level);
  const current = levels.find(({ level }) => level === detail.sliderLevel);
  const sideIds = new Set([
    ...detail.sideItems.map(({ itemId }) => itemId),
    ...(detail.sideRecommendations ?? []).map(({ itemId }) => itemId),
  ]);
  const excluded = (side: boolean) =>
    detail.excludedItems
      .filter(({ itemId }) => sideIds.has(itemId) === side)
      .map((item) => toProduct(item, true));
  const sections: ComboSection[] = [
    {
      id: SECTION_ID.MAIN,
      label: '',
      title: COMBO_EDIT_COPY.mainDish,
      addLabel: 'ingredient',
      items: [...detail.mainItems.map((item) => toProduct(item)), ...excluded(false)],
    },
    {
      id: SECTION_ID.SIDE,
      label: '',
      title: COMBO_EDIT_COPY.snacks,
      addLabel: 'product',
      items: [...detail.sideItems.map((item) => toProduct(item)), ...excluded(true)],
    },
  ];
  return {
    id: detail.combinationId,
    title: detail.title,
    image: detail.imageUrl ?? undefined,
    version: detail.version,
    savedToMyCombos: detail.saved,
    totalPrice: detail.totalAmount,
    budgetSteps: levels.map(({ totalAmount }) => totalAmount),
    budgetStep: Math.max(0, levels.indexOf(current ?? levels[0])),
    reason: current?.reasonMessage ?? detail.sideRecommendations?.[0]?.reasonMessage ?? '',
    sections,
    pantryExcluded: detail.pantryExcludedIngredients,
    updatedAt: detail.draftSavedAt,
    expiresAt: '',
  };
};

const fetchDetail = (combinationId: string) => api.get<CombinationDetail>(base(combinationId));

export const getCombination = async (combinationId: string) =>
  toCombo(await fetchDetail(combinationId));

export const updateCombination = async (
  combinationId: string,
  draft: ComboDraft & { version: number },
): Promise<Combo> => {
  const server = await fetchDetail(combinationId);
  if (server.version !== draft.version) {
    throw new ApiError('COMBO_VERSION_CONFLICT', '다른 곳에서 먼저 바뀌었어요', 409);
  }
  let { version } = server;
  const levels = [...server.sliderLevels].sort((a, b) => a.level - b.level);
  const nextLevel = levels[draft.budgetStep]?.level ?? server.sliderLevel;
  const levelChanged = nextLevel !== server.sliderLevel;
  if (draft.title !== server.title) {
    ({ version } = await api.patch<{ version: number }>(
      base(combinationId),
      { title: draft.title },
      { headers: ifMatch(version) },
    ));
  }

  {
    const current = new Map(
      [...server.mainItems, ...server.sideItems].map((item) => [item.itemId, item]),
    );
    const excluded = new Map(server.excludedItems.map((item) => [item.itemId, item]));
    for (const section of draft.sections) {
      const sectionCode = section.id === SECTION_ID.SIDE ? 'SIDE' : 'MAIN';
      for (const item of section.items) {
        const known = current.get(item.id) ?? excluded.get(item.id);
        if (!known) {
          if (item.removed) continue;
          ({ version } = await api.post<{ version: number }>(
            `${base(combinationId)}/items`,
            { productId: item.productId, section: sectionCode, quantity: item.quantity },
            { headers: ifMatch(version) },
          ));
          continue;
        }
        if (known.productId !== item.productId) {
          ({ version } = await api.put<{ version: number }>(
            `${base(combinationId)}/items/${encodeURIComponent(item.id)}/product`,
            { productId: item.productId },
            { headers: ifMatch(version) },
          ));
        }
        const wasRemoved = excluded.has(item.id);
        if (!levelChanged && !!item.removed !== wasRemoved) {
          ({ version } = await api.patch<{ version: number }>(
            `${base(combinationId)}/items/${encodeURIComponent(item.id)}`,
            { excluded: !!item.removed },
            { headers: ifMatch(version) },
          ));
        }
      }
    }
  }
  if (levelChanged) {
    ({ version } = await api.patch<{ version: number }>(
      base(combinationId),
      { sliderLevel: nextLevel },
      { headers: ifMatch(version) },
    ));
  }
  return getCombination(combinationId);
};

export const getCombinationAlternatives = async (
  combinationId: string,
  itemId: string,
  sort: AlternativeSort,
): Promise<ComboAlternatives> => {
  const { candidates } = await api.get<{ candidates: CandidateDto[] }>(
    `${base(combinationId)}/items/${encodeURIComponent(itemId)}/alternatives`,
    { params: { sort: SORT[sort] } },
  );
  return { category: '', items: candidates.map(toCandidate) };
};

export const searchAddableProducts = async (
  combinationId: string,
  keyword: string,
  sectionId: string,
): Promise<ComboCandidate[]> => {
  const { items } = await api.get<{ items: CandidateDto[] }>(
    `${base(combinationId)}/addable-products`,
    {
      params: {
        keyword: keyword.trim(),
        section: sectionId === SECTION_ID.SIDE ? 'SIDE' : 'MAIN',
      },
    },
  );
  return items.map(toCandidate);
};

export const saveCombination = async (combinationId: string) => {
  const { version } = await fetchDetail(combinationId);
  await api.put(
    `${base(combinationId)}/saved`,
    { saved: true },
    { headers: { ...ifMatch(version), 'Idempotency-Key': generateIdempotencyKey() } },
  );
};
