import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CookingFrequency,
  HouseholdSize,
  ShoppingType,
  Situation,
  Taste,
} from '@/constants/onboarding';
import { generateIdempotencyKey } from '@/services/onboardingService';

export interface OnboardingAnswers {
  shoppingType: ShoppingType | null;
  situations: Situation[];
  allergies: string[];
  noAllergy: boolean;
  dislikes: string[];
  householdSize: HouseholdSize | null;
  cookingFrequency: CookingFrequency | null;
  tastes: Taste[];
}

interface OnboardingState extends OnboardingAnswers {
  pendingIdempotencyKey: string | null;
  setShoppingType: (type: ShoppingType) => void;
  toggleSituation: (situation: Situation) => void;
  toggleAllergy: (allergy: string) => void;
  setNoAllergy: (noAllergy: boolean) => void;
  clearAllergies: () => void;
  toggleDislike: (ingredient: string) => void;
  setHouseholdSize: (size: HouseholdSize) => void;
  setCookingFrequency: (frequency: CookingFrequency) => void;
  toggleTaste: (taste: Taste) => void;
  ensureIdempotencyKey: () => string;
  clearIdempotencyKey: () => void;
  load: (answers: OnboardingAnswers) => void;
  reset: () => void;
}

const initialAnswers: OnboardingAnswers = {
  shoppingType: null,
  situations: [],
  allergies: [],
  noAllergy: false,
  dislikes: [],
  householdSize: null,
  cookingFrequency: null,
  tastes: [],
};

const toggle = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      ...initialAnswers,
      pendingIdempotencyKey: null,
      setShoppingType: (shoppingType) =>
        set((state) =>
          state.shoppingType === shoppingType
            ? state
            : { shoppingType, pendingIdempotencyKey: null },
        ),
      toggleSituation: (situation) =>
        set((state) => ({
          situations: toggle(state.situations, situation),
          pendingIdempotencyKey: null,
        })),
      toggleAllergy: (allergy) =>
        set((state) => ({
          allergies: toggle(state.allergies, allergy),
          noAllergy: false,
          pendingIdempotencyKey: null,
        })),
      setNoAllergy: (noAllergy) =>
        set((state) => {
          if (state.noAllergy === noAllergy && (!noAllergy || state.allergies.length === 0)) {
            return state;
          }
          return noAllergy
            ? { noAllergy, allergies: [], pendingIdempotencyKey: null }
            : { noAllergy, pendingIdempotencyKey: null };
        }),
      clearAllergies: () =>
        set((state) =>
          state.allergies.length === 0 ? state : { allergies: [], pendingIdempotencyKey: null },
        ),
      toggleDislike: (ingredient) =>
        set((state) => ({
          dislikes: toggle(state.dislikes, ingredient),
          pendingIdempotencyKey: null,
        })),
      setHouseholdSize: (householdSize) =>
        set((state) =>
          state.householdSize === householdSize
            ? state
            : { householdSize, pendingIdempotencyKey: null },
        ),
      setCookingFrequency: (cookingFrequency) =>
        set((state) =>
          state.cookingFrequency === cookingFrequency
            ? state
            : { cookingFrequency, pendingIdempotencyKey: null },
        ),
      toggleTaste: (taste) =>
        set((state) => ({
          tastes: toggle(state.tastes, taste),
          pendingIdempotencyKey: null,
        })),
      ensureIdempotencyKey: () => {
        const existing = get().pendingIdempotencyKey;
        if (existing) return existing;
        const nextKey = generateIdempotencyKey();
        set({ pendingIdempotencyKey: nextKey });
        return nextKey;
      },
      clearIdempotencyKey: () => set({ pendingIdempotencyKey: null }),
      load: (answers) => set({ ...answers, pendingIdempotencyKey: null }),
      reset: () => set({ ...initialAnswers, pendingIdempotencyKey: null }),
    }),
    {
      name: 'onboarding-draft',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export const selectStepComplete = {
  type: (state: OnboardingAnswers) => state.shoppingType !== null && state.situations.length > 0,
  allergy: (state: OnboardingAnswers) => state.noAllergy || state.allergies.length > 0,
  dislike: () => true,
  household: (state: OnboardingAnswers) =>
    state.householdSize !== null && state.cookingFrequency !== null,
  taste: (state: OnboardingAnswers) => state.tastes.length > 0,
};
