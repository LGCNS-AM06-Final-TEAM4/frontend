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

type OnboardingPersistedState = OnboardingAnswers & {
  pendingIdempotencyKey: string | null;
};

interface OnboardingState extends OnboardingPersistedState {
  setShoppingType: (type: ShoppingType) => void;
  toggleSituation: (situation: Situation) => void;
  toggleAllergy: (allergy: string) => void;
  setNoAllergy: (noAllergy: boolean) => void;
  clearAllergies: () => void;
  toggleDislike: (ingredient: string) => void;
  setHouseholdSize: (size: HouseholdSize) => void;
  setCookingFrequency: (frequency: CookingFrequency) => void;
  toggleTaste: (taste: Taste) => void;
  commitAnswers: (patch: Partial<OnboardingAnswers>) => void;
  ensureIdempotencyKey: () => string;
  clearIdempotencyKey: () => void;
  load: (answers: OnboardingAnswers) => void;
  reset: () => void;
}

const initialAnswers: OnboardingAnswers = {
  shoppingType: null,
  situations: [],
  allergies: [],
  noAllergy: true,
  dislikes: [],
  householdSize: null,
  cookingFrequency: null,
  tastes: [],
};

const toggle = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

const hasSameMembers = <T>(a: readonly T[], b: readonly T[]): boolean => {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size !== setB.size) return false;
  for (const item of setA) {
    if (!setB.has(item)) return false;
  }
  return true;
};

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
      commitAnswers: (patch) =>
        set((state) => {
          const nextPatch: Partial<OnboardingAnswers> = {};
          let hasChanges = false;

          if (patch.shoppingType !== undefined && patch.shoppingType !== state.shoppingType) {
            nextPatch.shoppingType = patch.shoppingType;
            hasChanges = true;
          }

          if (
            patch.situations !== undefined &&
            !hasSameMembers(patch.situations, state.situations)
          ) {
            nextPatch.situations = [...patch.situations];
            hasChanges = true;
          }

          if (patch.allergies !== undefined || patch.noAllergy !== undefined) {
            const normalizedNoAllergy =
              patch.noAllergy !== undefined
                ? patch.noAllergy
                : patch.allergies && patch.allergies.length > 0
                  ? false
                  : state.noAllergy;
            const normalizedAllergies = normalizedNoAllergy
              ? []
              : patch.allergies !== undefined
                ? [...patch.allergies]
                : state.allergies;

            if (normalizedNoAllergy !== state.noAllergy) {
              nextPatch.noAllergy = normalizedNoAllergy;
              hasChanges = true;
            }
            if (!hasSameMembers(normalizedAllergies, state.allergies)) {
              nextPatch.allergies = normalizedAllergies;
              hasChanges = true;
            }
          }

          if (patch.dislikes !== undefined && !hasSameMembers(patch.dislikes, state.dislikes)) {
            nextPatch.dislikes = [...patch.dislikes];
            hasChanges = true;
          }

          if (patch.householdSize !== undefined && patch.householdSize !== state.householdSize) {
            nextPatch.householdSize = patch.householdSize;
            hasChanges = true;
          }

          if (
            patch.cookingFrequency !== undefined &&
            patch.cookingFrequency !== state.cookingFrequency
          ) {
            nextPatch.cookingFrequency = patch.cookingFrequency;
            hasChanges = true;
          }

          if (patch.tastes !== undefined && !hasSameMembers(patch.tastes, state.tastes)) {
            nextPatch.tastes = [...patch.tastes];
            hasChanges = true;
          }

          if (!hasChanges) return state;
          return { ...nextPatch, pendingIdempotencyKey: null };
        }),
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
      version: 2,
      partialize: (state): OnboardingPersistedState => ({
        shoppingType: state.shoppingType,
        situations: state.situations,
        allergies: state.allergies,
        noAllergy: state.noAllergy,
        dislikes: state.dislikes,
        householdSize: state.householdSize,
        cookingFrequency: state.cookingFrequency,
        tastes: state.tastes,
        pendingIdempotencyKey: state.pendingIdempotencyKey,
      }),
      migrate: (): OnboardingPersistedState => ({
        ...initialAnswers,
        pendingIdempotencyKey: null,
      }),
    },
  ),
);

export const selectStepComplete = {
  type: (state: Pick<OnboardingAnswers, 'shoppingType' | 'situations'>) =>
    state.shoppingType !== null && state.situations.length > 0,
  allergy: (state: Pick<OnboardingAnswers, 'noAllergy' | 'allergies'>) =>
    state.noAllergy || state.allergies.length > 0,
  dislike: () => true,
  household: (state: Pick<OnboardingAnswers, 'householdSize' | 'cookingFrequency'>) =>
    state.householdSize !== null && state.cookingFrequency !== null,
  taste: (state: Pick<OnboardingAnswers, 'tastes'>) => state.tastes.length > 0,
};
