import { ApiError } from '@/lib';
import { MOCK_PANTRY, MOCK_PANTRY_CATALOG } from '@/mocks/pantry';

export type PantryCategory = 'basic' | 'paste' | 'powder' | 'custom';

export interface PantryItem {
  id: string;
  name: string;
  category: PantryCategory;
  owned: boolean;
}

const MOCK_DELAY = 400;
const COMMON_IDS = new Set(MOCK_PANTRY.map(({ id }) => id));

let mockPantry: PantryItem[] = structuredClone(MOCK_PANTRY);

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

// TODO: preference-service 조미료 보관함 조회 API(FN-MY-029) 나오면 api.get으로 교체
export const getPantry = async ({ empty = false } = {}): Promise<PantryItem[]> => {
  await delay();
  return empty
    ? MOCK_PANTRY.map((item) => ({ ...item, owned: false }))
    : structuredClone(mockPantry);
};

// TODO: preference-service 조미료 검색 API(FN-MY-032) 나오면 api.get으로 교체
export const searchPantry = async (query: string, { fail = false } = {}): Promise<PantryItem[]> => {
  await delay();
  if (fail) throw new ApiError('PANTRY_SEARCH_FAILED', '검색하지 못했어요', 500);
  const keyword = query.trim();
  return MOCK_PANTRY_CATALOG.filter(({ name }) => name.includes(keyword)).map((item) => ({
    ...item,
    owned: false,
  }));
};

// TODO: preference-service 조미료 보관함 저장 API(FN-MY-030, 직접 추가는 FN-MY-034) 나오면 api.put으로 교체
export const savePantry = async (
  owned: PantryItem[],
  { fail = false } = {},
): Promise<PantryItem[]> => {
  await delay();
  if (fail) throw new ApiError('PANTRY_SAVE_FAILED', '저장하지 못했어요', 500);
  const ownedIds = new Set(owned.map(({ id }) => id));
  // 자주 쓰는 조미료는 늘 남기고, 검색이나 직접 추가로 담은 조미료는 있을 때만 남김
  mockPantry = [
    ...MOCK_PANTRY.map((item) => ({ ...item, owned: ownedIds.has(item.id) })),
    ...owned.filter(({ id }) => !COMMON_IDS.has(id)).map((item) => ({ ...item, owned: true })),
  ];
  return structuredClone(mockPantry);
};
