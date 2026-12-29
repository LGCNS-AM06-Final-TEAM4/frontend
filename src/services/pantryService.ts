import { ApiError } from '@/lib';
import { MOCK_PANTRY } from '@/mocks/pantry';

export type PantryCategory = 'basic' | 'paste' | 'powder';

export interface PantryItem {
  id: string;
  name: string;
  category: PantryCategory;
  owned: boolean;
}

const MOCK_DELAY = 400;

let mockPantry: PantryItem[] = structuredClone(MOCK_PANTRY);

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

// TODO: preference-service 조미료 보관함 조회 API(FN-MY-029) 나오면 api.get으로 교체
export const getPantry = async ({ empty = false } = {}): Promise<PantryItem[]> => {
  await delay();
  return empty
    ? mockPantry.map((item) => ({ ...item, owned: false }))
    : structuredClone(mockPantry);
};

// TODO: preference-service 조미료 보관함 저장 API(FN-MY-030) 나오면 api.put으로 교체
export const savePantry = async (
  ownedIds: string[],
  { fail = false } = {},
): Promise<PantryItem[]> => {
  await delay();
  if (fail) throw new ApiError('PANTRY_SAVE_FAILED', '저장하지 못했어요', 500);
  mockPantry = mockPantry.map((item) => ({ ...item, owned: ownedIds.includes(item.id) }));
  return structuredClone(mockPantry);
};
