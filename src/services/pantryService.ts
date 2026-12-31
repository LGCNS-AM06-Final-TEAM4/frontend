import type { AxiosResponse } from 'axios';
import { ApiError } from '@/lib';
import { api, axiosInstance } from '@/lib/axiosInstance';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { MOCK_PANTRY, MOCK_PANTRY_CATALOG } from '@/mocks/pantry';
import type { ApiResponse } from '@/types/api';

export type PantryCategory = 'basic' | 'paste' | 'powder' | 'custom';

export interface PantryItem {
  id: string;
  name: string;
  category: PantryCategory;
  owned: boolean;
}

export interface Pantry {
  items: PantryItem[];
  etag: string | null;
}

type ServerCategory = 'BASIC' | 'PASTE' | 'POWDER_SAUCE';

interface StandardSeasoning {
  pantryItemId: string;
  name: string;
  category: ServerCategory;
}

interface MySeasoning {
  pantryItemId: string | null;
  name: string;
  category: ServerCategory | null;
  entryId: string | null;
}

const CATEGORY_BY_SERVER: Record<ServerCategory, PantryCategory> = {
  BASIC: 'basic',
  PASTE: 'paste',
  POWDER_SAUCE: 'powder',
};

const STANDARDS = '/v1/seasonings';
const MINE = '/v1/preferences/me/seasonings';
const CUSTOM_PREFIX = 'custom:';

export const normalizePantryName = (raw: string) =>
  raw.normalize('NFC').replace(/\s+/gu, ' ').trim();
export const customPantryId = (name: string) => `${CUSTOM_PREFIX}${name}`;
const isPantryMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const toStandard = ({ pantryItemId, name, category }: StandardSeasoning, owned: boolean) => ({
  id: pantryItemId,
  name,
  category: CATEGORY_BY_SERVER[category],
  owned,
});

const toPantry = (
  standards: PantryItem[],
  { data, headers }: AxiosResponse<ApiResponse<{ items: MySeasoning[] }>>,
): Pantry => {
  const mine = data.data?.items ?? [];
  const ownedIds = new Set(
    mine.filter(({ entryId }) => entryId === null).map(({ pantryItemId }) => pantryItemId),
  );
  const listedIds = new Set(standards.map(({ id }) => id));
  return {
    items: [
      ...standards.map((standard) => ({ ...standard, owned: ownedIds.has(standard.id) })),
      ...mine
        .filter(
          (item): item is MySeasoning & { pantryItemId: string } =>
            item.entryId === null &&
            item.pantryItemId !== null &&
            !listedIds.has(item.pantryItemId),
        )
        .map(({ pantryItemId, name, category }) => ({
          id: pantryItemId,
          name,
          category: category ? CATEGORY_BY_SERVER[category] : 'basic',
          owned: true,
        })),
      ...mine
        .filter(({ entryId }) => entryId !== null)
        .map(({ name }) => ({
          id: customPantryId(name),
          name,
          category: 'custom' as const,
          owned: true,
        })),
    ],
    etag: typeof headers.etag === 'string' ? headers.etag : null,
  };
};

const getStandards = async (keyword?: string) =>
  (await api.get<{ items: StandardSeasoning[] }>(STANDARDS, { params: { keyword } })).items.map(
    (standard) => toStandard(standard, false),
  );

const MOCK_DELAY = 400;

let mockPantry: PantryItem[] = structuredClone(MOCK_PANTRY);

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

export const getPantry = async ({ empty = false } = {}): Promise<Pantry> => {
  if (!isPantryMock()) {
    const [standards, mine] = await Promise.all([
      getStandards(),
      axiosInstance.get<ApiResponse<{ items: MySeasoning[] }>>(MINE),
    ]);
    return toPantry(standards, mine);
  }
  await delay();
  return {
    items: empty
      ? MOCK_PANTRY.map((item) => ({ ...item, owned: false }))
      : structuredClone(mockPantry),
    etag: null,
  };
};

export const searchPantry = async (query: string, { fail = false } = {}): Promise<PantryItem[]> => {
  if (!isPantryMock()) {
    return getStandards(normalizePantryName(query));
  }
  await delay();
  if (fail) throw new ApiError('PANTRY_SEARCH_FAILED', '검색하지 못했어요', 500);
  const keyword = normalizePantryName(query);
  return MOCK_PANTRY_CATALOG.filter(({ name }) => normalizePantryName(name).includes(keyword)).map(
    (item) => ({
      ...item,
      owned: false,
    }),
  );
};

export const savePantry = async (
  owned: PantryItem[],
  current: Pantry | undefined,
  { fail = false } = {},
): Promise<Pantry> => {
  if (!isPantryMock()) {
    const body = {
      pantryItemIds: owned.filter(({ category }) => category !== 'custom').map(({ id }) => id),
      customNames: owned.filter(({ category }) => category === 'custom').map(({ name }) => name),
    };
    const mine = await axiosInstance.put<ApiResponse<{ items: MySeasoning[] }>>(MINE, body, {
      headers: {
        'If-Match': current?.etag ?? '"0"',
        'Idempotency-Key': generateIdempotencyKey(),
      },
    });
    const standards = new Map(
      [...(current?.items ?? []), ...owned]
        .filter(({ category }) => category !== 'custom')
        .map((item) => [item.id, item]),
    );
    return toPantry([...standards.values()], mine);
  }
  await delay();
  if (fail) throw new ApiError('PANTRY_SAVE_FAILED', '저장하지 못했어요', 500);
  const ownedIds = new Set(owned.map(({ id }) => id));
  mockPantry = [
    ...MOCK_PANTRY.map((item) => ({ ...item, owned: ownedIds.has(item.id) })),
    ...owned
      .filter(({ category }) => category === 'custom')
      .map((item) => ({ ...item, owned: true })),
  ];
  return { items: structuredClone(mockPantry), etag: null };
};
