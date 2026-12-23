import { ALLERGIES } from '@/constants/onboarding';
import { axiosInstance } from '@/lib/axiosInstance';

export interface AllergenItem {
  allergenCode: string;
  name: string;
  isMajor: boolean;
}

export interface ApiErrorPayload {
  code?: string;
  message?: string;
}

export interface AllergensResponse {
  success: boolean;
  data: {
    items: AllergenItem[];
  } | null;
  error: ApiErrorPayload | null;
}

export interface OnboardingService {
  getAllergens: (keyword?: string) => Promise<AllergenItem[]>;
}

const MAJOR_ALLERGEN_COUNT = 9;

function isAllergenItem(value: unknown): value is AllergenItem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.allergenCode === 'string' &&
    candidate.allergenCode.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.length > 0 &&
    typeof candidate.isMajor === 'boolean'
  );
}

export function parseAllergensResponse(payload: unknown): AllergenItem[] {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('알레르기 목록 응답 형식이 올바르지 않아요.');
  }

  const response = payload as Record<string, unknown>;
  if (response.success !== true) {
    const errorObj =
      typeof response.error === 'object' && response.error !== null
        ? (response.error as Record<string, unknown>)
        : null;
    const message =
      typeof errorObj?.message === 'string' && errorObj.message.trim().length > 0
        ? errorObj.message
        : '알레르기 목록을 불러오지 못했어요.';
    throw new Error(message);
  }

  const dataObj =
    typeof response.data === 'object' && response.data !== null
      ? (response.data as Record<string, unknown>)
      : null;

  if (!dataObj || !Array.isArray(dataObj.items) || !dataObj.items.every(isAllergenItem)) {
    throw new Error('알레르기 목록 응답 형식이 올바르지 않아요.');
  }

  return dataObj.items;
}

export const LOCAL_ALLERGENS: readonly AllergenItem[] = ALLERGIES.map((name, index) => ({
  allergenCode: `ALLERGEN_${String(index + 1).padStart(2, '0')}`,
  name,
  isMajor: index < MAJOR_ALLERGEN_COUNT,
}));

export function filterLocalAllergens(keyword = ''): AllergenItem[] {
  const normalized = keyword.trim().toLowerCase();
  if (!normalized) return [...LOCAL_ALLERGENS];
  return LOCAL_ALLERGENS.filter((item) => item.name.toLowerCase().includes(normalized));
}

export const localOnboardingService: OnboardingService = {
  async getAllergens(keyword = '') {
    return filterLocalAllergens(keyword);
  },
};

export const apiOnboardingService: OnboardingService = {
  async getAllergens(keyword = '') {
    const trimmed = keyword.trim();
    const { data } = await axiosInstance.get<unknown>('/v1/allergens', {
      params: trimmed ? { keyword: trimmed } : undefined,
    });
    return parseAllergensResponse(data);
  },
};

// 2.8.5 실API 연동 시 apiOnboardingService로 교체하거나 환경 분기한다.
export const onboardingService: OnboardingService = localOnboardingService;
