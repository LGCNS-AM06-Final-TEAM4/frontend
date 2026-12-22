import {
  ALLERGIES,
  type CookingFrequency,
  type HouseholdSize,
  type ShoppingType,
  type Situation,
  type Taste,
} from '@/constants/onboarding';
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

export interface SaveOnboardingPayload {
  shoppingType: ShoppingType | null;
  situations: Situation[];
  allergies: string[];
  noAllergy: boolean;
  dislikes: string[];
  householdSize: HouseholdSize | null;
  cookingFrequency: CookingFrequency | null;
  tastes: Taste[];
}

export interface SaveOnboardingOptions {
  mockError?: 'always' | 'once';
}

export interface OnboardingService {
  getAllergens: (keyword?: string) => Promise<AllergenItem[]>;
  saveOnboarding: (
    payload: SaveOnboardingPayload,
    idempotencyKey: string,
    options?: SaveOnboardingOptions,
  ) => Promise<void>;
}

const MAJOR_ALLERGEN_COUNT = 9;
const LOCAL_SAVE_DELAY_MS = 180;
const DEFAULT_SAVE_ERROR_MESSAGE = '잠시 후 다시 시도해 주세요';
const failedOnceKeys = new Set<string>();

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return `fallback-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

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

function extractApiErrorMessage(response: Record<string, unknown>, fallback: string): string {
  const errorObj =
    typeof response.error === 'object' && response.error !== null
      ? (response.error as Record<string, unknown>)
      : null;
  return typeof errorObj?.message === 'string' && errorObj.message.trim().length > 0
    ? errorObj.message
    : fallback;
}

export function parseAllergensResponse(payload: unknown): AllergenItem[] {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('알레르기 목록 응답 형식이 올바르지 않아요.');
  }

  const response = payload as Record<string, unknown>;
  if (response.success !== true) {
    throw new Error(extractApiErrorMessage(response, '알레르기 목록을 불러오지 못했어요.'));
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

export function parseSaveOnboardingResponse(payload: unknown): void {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('온보딩 저장 응답 형식이 올바르지 않아요.');
  }

  const response = payload as Record<string, unknown>;
  if (response.success !== true) {
    throw new Error(extractApiErrorMessage(response, DEFAULT_SAVE_ERROR_MESSAGE));
  }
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

function validateIdempotencyKey(idempotencyKey: string): string {
  const trimmedKey = idempotencyKey.trim();
  if (!trimmedKey) {
    throw new Error('요청 식별 키가 올바르지 않아요.');
  }
  return trimmedKey;
}

export const localOnboardingService: OnboardingService = {
  async getAllergens(keyword = '') {
    return filterLocalAllergens(keyword);
  },

  async saveOnboarding(payload, idempotencyKey, options) {
    const validatedKey = validateIdempotencyKey(idempotencyKey);
    void payload;

    await new Promise((resolve) => {
      setTimeout(resolve, LOCAL_SAVE_DELAY_MS);
    });

    if (import.meta.env.DEV && options?.mockError === 'always') {
      throw new Error(DEFAULT_SAVE_ERROR_MESSAGE);
    }

    if (import.meta.env.DEV && options?.mockError === 'once' && !failedOnceKeys.has(validatedKey)) {
      failedOnceKeys.add(validatedKey);
      throw new Error(DEFAULT_SAVE_ERROR_MESSAGE);
    }

    failedOnceKeys.delete(validatedKey);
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

  async saveOnboarding(payload, idempotencyKey) {
    const validatedKey = validateIdempotencyKey(idempotencyKey);
    const { data } = await axiosInstance.put<unknown>('/v1/onboarding', payload, {
      headers: {
        'Idempotency-Key': validatedKey,
      },
    });
    parseSaveOnboardingResponse(data);
  },
};

// 2.8.5 실API 연동 시 apiOnboardingService로 교체하거나 환경 분기한다.
export const onboardingService: OnboardingService = localOnboardingService;
