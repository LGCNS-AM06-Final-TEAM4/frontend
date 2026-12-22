import {
  ALLERGIES,
  COOKING_FREQUENCIES,
  DISLIKED_INGREDIENT_OPTIONS,
  HOUSEHOLD_SIZES,
  SHOPPING_TYPES,
  SITUATIONS,
  TASTES,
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

export interface OnboardingShoppingTypeOption {
  code: ShoppingType;
  label: string;
  description: string;
}

export interface OnboardingSituationOption {
  code: Situation;
  label: string;
}

export interface OnboardingDislikeOption {
  semanticId: string;
  name: string;
}

export interface OnboardingCookingFrequencyOption {
  code: CookingFrequency;
  label: string;
}

export interface OnboardingFoodCardOption {
  foodId: Taste;
  name: string;
  imageUrl: string | null;
}

export interface OnboardingOptions {
  shoppingTypes: readonly OnboardingShoppingTypeOption[];
  shoppingSituations: readonly OnboardingSituationOption[];
  cannotEatIngredients: readonly OnboardingDislikeOption[];
  householdSizes: readonly HouseholdSize[];
  cookingFrequencies: readonly OnboardingCookingFrequencyOption[];
  foodCards: readonly OnboardingFoodCardOption[];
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

export interface SaveOnboardingRequestDto {
  shoppingType: ShoppingType;
  shoppingSituations: Situation[];
  allergy: {
    none: boolean;
    allergenCodes: string[];
    customAllergens: string[];
  };
  cannotEatSemanticIds: string[];
  householdSize: HouseholdSize;
  cookingFrequency: CookingFrequency;
  favoriteFoodIds: Taste[];
}

export interface SaveOnboardingOptions {
  mockError?: 'always' | 'once';
  allergenCatalog?: readonly AllergenItem[];
  dislikeOptions?: readonly OnboardingDislikeOption[];
}

export interface OnboardingService {
  getOptions: () => Promise<OnboardingOptions>;
  getAllergens: (keyword?: string) => Promise<AllergenItem[]>;
  saveOnboarding: (
    payload: SaveOnboardingPayload,
    idempotencyKey: string,
    options?: SaveOnboardingOptions,
  ) => Promise<void>;
}

const MAJOR_ALLERGEN_COUNT = 9;
const LOCAL_SAVE_DELAY_MS = 180;
const DEFAULT_SAVE_ERROR_MESSAGE = '저장하지 못했어요. 다시 시도해 주세요';
const failedOnceKeys = new Set<string>();

const SHOPPING_TYPE_CODES = new Set<string>(SHOPPING_TYPES.map((item) => item.value));
const SITUATION_CODES = new Set<string>(SITUATIONS.map((item) => item.value));
const HOUSEHOLD_SIZE_CODES = new Set<string>(HOUSEHOLD_SIZES.map((item) => item.value));
const COOKING_FREQUENCY_CODES = new Set<string>(COOKING_FREQUENCIES.map((item) => item.value));
const TASTE_CODES = new Set<string>(TASTES.map((item) => item.value));

export const LOCAL_ONBOARDING_OPTIONS: OnboardingOptions = {
  shoppingTypes: SHOPPING_TYPES.map((item) => ({
    code: item.value,
    label: item.label,
    description: item.description,
  })),
  shoppingSituations: SITUATIONS.map((item) => ({
    code: item.value,
    label: item.label,
  })),
  cannotEatIngredients: DISLIKED_INGREDIENT_OPTIONS.map((item) => ({
    semanticId: item.semanticId,
    name: item.name,
  })),
  householdSizes: HOUSEHOLD_SIZES.map((item) => item.value),
  cookingFrequencies: COOKING_FREQUENCIES.map((item) => ({
    code: item.value,
    label: item.label,
  })),
  foodCards: TASTES.map((item) => ({
    foodId: item.value,
    name: item.label,
    imageUrl: null,
  })),
};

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

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isAllergenItem(value: unknown): value is AllergenItem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.allergenCode) &&
    isNonEmptyString(candidate.name) &&
    typeof candidate.isMajor === 'boolean'
  );
}

function isShoppingTypeOption(value: unknown): value is OnboardingShoppingTypeOption {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.code) &&
    SHOPPING_TYPE_CODES.has(candidate.code) &&
    isNonEmptyString(candidate.label) &&
    typeof candidate.description === 'string'
  );
}

function isSituationOption(value: unknown): value is OnboardingSituationOption {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.code) &&
    SITUATION_CODES.has(candidate.code) &&
    isNonEmptyString(candidate.label)
  );
}

function isDislikeOption(value: unknown): value is OnboardingDislikeOption {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return isNonEmptyString(candidate.semanticId) && isNonEmptyString(candidate.name);
}

function isHouseholdSize(value: unknown): value is HouseholdSize {
  return typeof value === 'string' && HOUSEHOLD_SIZE_CODES.has(value);
}

function isCookingFrequencyOption(value: unknown): value is OnboardingCookingFrequencyOption {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.code) &&
    COOKING_FREQUENCY_CODES.has(candidate.code) &&
    isNonEmptyString(candidate.label)
  );
}

function isFoodCardOption(value: unknown): value is OnboardingFoodCardOption {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.foodId) &&
    TASTE_CODES.has(candidate.foodId) &&
    isNonEmptyString(candidate.name) &&
    (candidate.imageUrl === null ||
      candidate.imageUrl === undefined ||
      typeof candidate.imageUrl === 'string')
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

export function parseOnboardingOptionsResponse(payload: unknown): OnboardingOptions {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('온보딩 선택지 응답 형식이 올바르지 않아요.');
  }

  const response = payload as Record<string, unknown>;
  if (response.success !== true) {
    throw new Error(extractApiErrorMessage(response, '온보딩 선택지를 불러오지 못했어요.'));
  }

  const dataObj =
    typeof response.data === 'object' && response.data !== null
      ? (response.data as Record<string, unknown>)
      : null;

  if (
    !dataObj ||
    !Array.isArray(dataObj.shoppingTypes) ||
    dataObj.shoppingTypes.length === 0 ||
    !dataObj.shoppingTypes.every(isShoppingTypeOption) ||
    !Array.isArray(dataObj.shoppingSituations) ||
    dataObj.shoppingSituations.length === 0 ||
    !dataObj.shoppingSituations.every(isSituationOption) ||
    !Array.isArray(dataObj.cannotEatIngredients) ||
    !dataObj.cannotEatIngredients.every(isDislikeOption) ||
    !Array.isArray(dataObj.householdSizes) ||
    dataObj.householdSizes.length === 0 ||
    !dataObj.householdSizes.every(isHouseholdSize) ||
    !Array.isArray(dataObj.cookingFrequencies) ||
    dataObj.cookingFrequencies.length === 0 ||
    !dataObj.cookingFrequencies.every(isCookingFrequencyOption) ||
    !Array.isArray(dataObj.foodCards) ||
    dataObj.foodCards.length === 0 ||
    !dataObj.foodCards.every(isFoodCardOption)
  ) {
    throw new Error('온보딩 선택지 응답 형식이 올바르지 않아요.');
  }

  return {
    shoppingTypes: dataObj.shoppingTypes,
    shoppingSituations: dataObj.shoppingSituations,
    cannotEatIngredients: dataObj.cannotEatIngredients,
    householdSizes: dataObj.householdSizes,
    cookingFrequencies: dataObj.cookingFrequencies,
    foodCards: dataObj.foodCards.map((card) => ({
      foodId: card.foodId,
      name: card.name,
      imageUrl: card.imageUrl && card.imageUrl.trim().length > 0 ? card.imageUrl : null,
    })),
  };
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

export function toSaveOnboardingRequestDto(
  payload: SaveOnboardingPayload,
  allergenCatalog: readonly AllergenItem[] = LOCAL_ALLERGENS,
  dislikeOptions: readonly OnboardingDislikeOption[] = LOCAL_ONBOARDING_OPTIONS.cannotEatIngredients,
): SaveOnboardingRequestDto {
  if (
    !payload.shoppingType ||
    payload.situations.length === 0 ||
    (!payload.noAllergy && payload.allergies.length === 0) ||
    !payload.householdSize ||
    !payload.cookingFrequency ||
    payload.tastes.length === 0
  ) {
    throw new Error('필수 온보딩 항목이 누락되었어요.');
  }

  const allergenCodeByName = new Map(allergenCatalog.map((item) => [item.name, item.allergenCode]));
  const allergenCodes: string[] = [];
  const customAllergens: string[] = [];

  if (!payload.noAllergy) {
    for (const name of payload.allergies) {
      const code = allergenCodeByName.get(name);
      if (code) {
        allergenCodes.push(code);
      } else {
        customAllergens.push(name);
      }
    }
  }

  const semanticIdByName = new Map(dislikeOptions.map((item) => [item.name, item.semanticId]));
  const cannotEatSemanticIds = payload.dislikes.map((name) => semanticIdByName.get(name) ?? name);

  return {
    shoppingType: payload.shoppingType,
    shoppingSituations: [...payload.situations],
    allergy: {
      none: payload.noAllergy,
      allergenCodes,
      customAllergens,
    },
    cannotEatSemanticIds,
    householdSize: payload.householdSize,
    cookingFrequency: payload.cookingFrequency,
    favoriteFoodIds: [...payload.tastes],
  };
}

function validateIdempotencyKey(idempotencyKey: string): string {
  const trimmedKey = idempotencyKey.trim();
  if (!trimmedKey) {
    throw new Error('요청 식별 키가 올바르지 않아요.');
  }
  return trimmedKey;
}

export const localOnboardingService: OnboardingService = {
  async getOptions() {
    return LOCAL_ONBOARDING_OPTIONS;
  },

  async getAllergens(keyword = '') {
    return filterLocalAllergens(keyword);
  },

  async saveOnboarding(payload, idempotencyKey, options) {
    const validatedKey = validateIdempotencyKey(idempotencyKey);
    toSaveOnboardingRequestDto(payload, options?.allergenCatalog, options?.dislikeOptions);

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
  async getOptions() {
    const { data } = await axiosInstance.get<unknown>('/v1/onboarding/options');
    return parseOnboardingOptionsResponse(data);
  },

  async getAllergens(keyword = '') {
    const trimmed = keyword.trim();
    const { data } = await axiosInstance.get<unknown>('/v1/allergens', {
      params: trimmed ? { keyword: trimmed } : undefined,
    });
    return parseAllergensResponse(data);
  },

  async saveOnboarding(payload, idempotencyKey, options) {
    const validatedKey = validateIdempotencyKey(idempotencyKey);
    const requestDto = toSaveOnboardingRequestDto(
      payload,
      options?.allergenCatalog,
      options?.dislikeOptions,
    );
    const { data } = await axiosInstance.put<unknown>('/v1/onboarding', requestDto, {
      headers: {
        'Idempotency-Key': validatedKey,
      },
    });
    parseSaveOnboardingResponse(data);
  },
};

// preference-service API 구현 완료 시 apiOnboardingService로 교체하거나 환경 분기한다.
export const onboardingService: OnboardingService = localOnboardingService;
