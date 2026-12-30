import { DISLIKED_INGREDIENT_OPTIONS } from '@/constants/onboarding';
import { api, ApiError, axiosInstance } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import type { MyTastePreview } from '@/services/mypageService';
import type { ApiResponse } from '@/types/api';

export type CannotEatSource = 'DIRECT' | 'SWIPE';
export interface AllergenOption {
  allergenCode: string;
  name: string;
  isMajor: boolean;
}
export interface CannotEatEntry {
  semanticId: string;
  name: string;
  sources: CannotEatSource[];
}
export interface TasteProfile {
  householdSize: string | null;
  cookingFrequency: string | null;
  allergy: {
    none: boolean;
    allergens: { allergenCode: string; name: string }[];
    customAllergens: string[];
  };
  cannotEatEntries: CannotEatEntry[];
  version: string;
  epoch: string;
}
export interface UpdateTastePayload {
  householdSize?: string;
  cookingFrequency?: string;
  allergy?: { none: boolean; allergenCodes: string[]; customAllergens: string[] };
  cannotEatSemanticIds?: string[];
}
export interface ResetTasteResponse {
  epoch: string;
  personalizationMode: string;
  unlock: { status: string; likeCount: number; target: number };
}
type ProfileDto = Pick<TasteProfile, 'householdSize' | 'cookingFrequency'> & {
  allergy: TasteProfile['allergy'] | null;
  cannotEatIngredients?: { semanticId: string; name: string }[] | null;
  cannotEatEntries?: { semanticId: string; name: string; sources?: string[] }[] | null;
};

// 백엔드 OnboardingCatalog.java 기준 22종 알레르겐 카탈로그 (상위 9종 isMajor)
const ALLERGEN_RAW =
  'EGG:달걀,MILK:우유,WHEAT:밀,BUCKWHEAT:메밀,SOY:대두,PEANUT:땅콩,WALNUT:호두,PINE_NUT:잣,SHRIMP:새우,CRAB:게,MACKEREL:고등어,PEACH:복숭아,TOMATO:토마토,SESAME:참깨,ALMOND:아몬드,CASHEW:캐슈너트,CHICKEN:닭고기,PORK:돼지고기,BEEF:쇠고기,SQUID:오징어,SHELLFISH:조개류 전체,SULFITE:아황산류';
export const ALLERGEN_CATALOG: readonly AllergenOption[] = ALLERGEN_RAW.split(',').map((p, i) => {
  const [allergenCode, name] = p.split(':');
  return { allergenCode, name, isMajor: i < 9 };
});
const ALLERGEN_MAP = new Map(ALLERGEN_CATALOG.map((a) => [a.allergenCode, a.name]));
const INGREDIENT_MAP = new Map<string, string>(
  DISLIKED_INGREDIENT_OPTIONS.map((i) => [i.semanticId, i.name]),
);

let mockTaste: TasteProfile = {
  householdSize: 'THREE_FOUR',
  cookingFrequency: 'WEEKLY_3_5',
  allergy: {
    none: false,
    allergens: [
      { allergenCode: 'PEANUT', name: '땅콩' },
      { allergenCode: 'SHRIMP', name: '새우' },
    ],
    customAllergens: [],
  },
  cannotEatEntries: [
    { semanticId: 'CUCUMBER', name: '오이', sources: ['DIRECT'] },
    { semanticId: 'CILANTRO', name: '고수', sources: ['DIRECT'] },
    { semanticId: 'SPICY', name: '매운 것', sources: ['DIRECT'] },
  ],
  version: '1',
  epoch: '1',
};

const delay = () => new Promise<void>((r) => window.setTimeout(r, 100));
const hdr = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const isSrc = (s: string): s is CannotEatSource => s === 'DIRECT' || s === 'SWIPE';
const ensure = (ok: boolean, code: string, msg: string, status: number) => {
  if (!ok) throw new ApiError(code, msg, status);
};

export const isTasteMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const toProfile = (dto: ProfileDto, version: string, epoch: string): TasteProfile => {
  const a = dto.allergy;
  const cannotEatEntries: CannotEatEntry[] = dto.cannotEatEntries?.length
    ? dto.cannotEatEntries.map((e) => ({
        semanticId: e.semanticId,
        name: e.name,
        sources: (e.sources ?? ['DIRECT']).filter(isSrc),
      }))
    : (dto.cannotEatIngredients ?? []).map((i) => ({ ...i, sources: ['DIRECT'] }));
  const allergy = a
    ? {
        none: Boolean(a.none),
        allergens: a.allergens ?? [],
        customAllergens: a.customAllergens ?? [],
      }
    : { none: true, allergens: [], customAllergens: [] };
  return {
    householdSize: dto.householdSize,
    cookingFrequency: dto.cookingFrequency,
    allergy,
    cannotEatEntries,
    version,
    epoch,
  };
};

export const getMockTastePreview = (): MyTastePreview => ({
  householdSize: mockTaste.householdSize,
  allergyCount: mockTaste.allergy.none
    ? 0
    : mockTaste.allergy.allergens.length + mockTaste.allergy.customAllergens.length,
  cannotEatCount: mockTaste.cannotEatEntries.length,
});

export const getMyTaste = async (): Promise<TasteProfile> => {
  if (isTasteMock()) {
    await delay();
    ensure(
      !(import.meta.env.DEV && new URLSearchParams(window.location.search).get('mock') === 'error'),
      'INTERNAL_ERROR',
      '취향 정보를 불러오지 못했어요',
      500,
    );
    return structuredClone(mockTaste);
  }
  const { data, headers } = await axiosInstance.get<ApiResponse<ProfileDto>>('/v1/preferences/me');
  ensure(Boolean(data.data), 'INVALID_RESPONSE', '취향 정보를 불러오지 못했어요', 500);
  return toProfile(
    data.data!,
    hdr(headers['preference-profile-version']),
    hdr(headers['preference-epoch']),
  );
};

export const searchAllergens = async (keyword = ''): Promise<AllergenOption[]> => {
  const q = keyword.trim();
  if (isTasteMock()) {
    await delay();
    return q ? ALLERGEN_CATALOG.filter((i) => i.name.includes(q)) : [...ALLERGEN_CATALOG];
  }
  const res = await api.get<{ items: AllergenOption[] }>('/v1/allergens', {
    params: q ? { keyword: q } : undefined,
  });
  return res.items ?? [];
};

export const getCannotEatOptions = async (): Promise<{ semanticId: string; name: string }[]> => {
  if (isTasteMock()) {
    await delay();
    return DISLIKED_INGREDIENT_OPTIONS.map((i) => ({ ...i }));
  }
  const res = await api.get<{ cannotEatIngredients?: { semanticId: string; name: string }[] }>(
    '/v1/onboarding/options',
  );
  return res.cannotEatIngredients ?? [];
};

const mergeEntries = (directIds: string[], prev: CannotEatEntry[]): CannotEatEntry[] => {
  const direct = new Set(directIds);
  const swipe = new Set(prev.filter((e) => e.sources.includes('SWIPE')).map((e) => e.semanticId));
  return [...new Set([...direct, ...swipe])].map((id) => ({
    semanticId: id,
    name: INGREDIENT_MAP.get(id) ?? prev.find((e) => e.semanticId === id)?.name ?? id,
    sources: [
      ...(direct.has(id) ? (['DIRECT'] as const) : []),
      ...(swipe.has(id) ? (['SWIPE'] as const) : []),
    ],
  }));
};

export const updateMyTaste = async ({
  payload,
  version,
  idempotencyKey,
  prevEpoch = '',
}: {
  payload: UpdateTastePayload;
  version: string;
  idempotencyKey?: string;
  prevEpoch?: string;
}): Promise<TasteProfile> => {
  const body = Object.fromEntries(
    Object.entries(payload).filter(([, v]) => v !== undefined),
  ) as UpdateTastePayload;
  ensure(Object.keys(body).length > 0, 'NO_CHANGES', '변경된 항목이 없어요', 400);

  if (isTasteMock()) {
    await delay();
    ensure(version === mockTaste.version, 'VERSION_CONFLICT', '다른 곳에서 먼저 바뀌었어요', 409);
    const next = structuredClone(mockTaste);
    if (body.householdSize !== undefined) next.householdSize = body.householdSize;
    if (body.cookingFrequency !== undefined) next.cookingFrequency = body.cookingFrequency;
    if (body.allergy) {
      const allergens = body.allergy.none
        ? []
        : body.allergy.allergenCodes.map((c) => ({
            allergenCode: c,
            name: ALLERGEN_MAP.get(c) ?? c,
          }));
      const customAllergens = body.allergy.none ? [] : [...body.allergy.customAllergens];
      next.allergy = {
        none: !allergens.length && !customAllergens.length,
        allergens,
        customAllergens,
      };
    }
    if (body.cannotEatSemanticIds) {
      next.cannotEatEntries = mergeEntries(body.cannotEatSemanticIds, next.cannotEatEntries);
    }
    next.version = String(Number(next.version) + 1);
    mockTaste = next;
    return structuredClone(mockTaste);
  }
  ensure(
    /^[0-9]{1,19}$/.test(version),
    'PRECONDITION_REQUIRED',
    '최신 취향 정보를 다시 불러와 주세요',
    428,
  );
  const { data, headers } = await axiosInstance.patch<ApiResponse<ProfileDto>>(
    '/v1/preferences/me',
    body,
    {
      headers: {
        'If-Preference-Profile-Version': version,
        'Idempotency-Key': idempotencyKey || generateIdempotencyKey(),
      },
    },
  );
  ensure(Boolean(data.data), 'INVALID_RESPONSE', '저장 결과를 확인하지 못했어요', 500);
  return toProfile(
    data.data!,
    hdr(headers['preference-profile-version']) || version,
    hdr(headers['preference-epoch']) || prevEpoch,
  );
};

export const resetMyTaste = async ({
  expectedEpoch,
  commandId,
}: {
  expectedEpoch: string;
  commandId?: string;
}): Promise<ResetTasteResponse> => {
  if (isTasteMock()) {
    await delay();
    ensure(expectedEpoch === mockTaste.epoch, 'STALE_EPOCH', '다른 곳에서 먼저 바뀌었어요', 409);
    const epoch = String(Number(mockTaste.epoch) + 1);
    const kept = mockTaste.cannotEatEntries
      .filter((e) => e.sources.includes('DIRECT'))
      .map((e) => ({ ...e, sources: ['DIRECT'] as CannotEatSource[] }));
    mockTaste = { ...mockTaste, cannotEatEntries: kept, epoch };
    return {
      epoch,
      personalizationMode: 'OFF',
      unlock: { status: 'LOCKED', likeCount: 0, target: 10 },
    };
  }
  ensure(
    /^(0|[1-9][0-9]{0,18})$/.test(expectedEpoch),
    'VALIDATION_ERROR',
    '최신 취향 정보를 다시 불러와 주세요',
    400,
  );
  return api.post<ResetTasteResponse>('/v1/preferences/me/reset', {
    commandId: commandId || generateIdempotencyKey(),
    expectedEpoch,
  });
};
