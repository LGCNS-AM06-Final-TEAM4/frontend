import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CookingFrequency,
  HouseholdSize,
  ShoppingType,
  Situation,
  Taste,
} from '@/constants/onboarding';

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
  setShoppingType: (type: ShoppingType) => void;
  toggleSituation: (situation: Situation) => void;
  toggleAllergy: (allergy: string) => void;
  setNoAllergy: (noAllergy: boolean) => void;
  clearAllergies: () => void;
  toggleDislike: (ingredient: string) => void;
  setHouseholdSize: (size: HouseholdSize) => void;
  setCookingFrequency: (frequency: CookingFrequency) => void;
  toggleTaste: (taste: Taste) => void;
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
    (set) => ({
      ...initialAnswers,
      setShoppingType: (shoppingType) => set({ shoppingType }),
      toggleSituation: (situation) =>
        set((state) => ({ situations: toggle(state.situations, situation) })),
      toggleAllergy: (allergy) =>
        set((state) => ({ allergies: toggle(state.allergies, allergy), noAllergy: false })),
      setNoAllergy: (noAllergy) => set(noAllergy ? { noAllergy, allergies: [] } : { noAllergy }),
      clearAllergies: () => set({ allergies: [] }),
      toggleDislike: (ingredient) =>
        set((state) => ({ dislikes: toggle(state.dislikes, ingredient) })),
      setHouseholdSize: (householdSize) => set({ householdSize }),
      setCookingFrequency: (cookingFrequency) => set({ cookingFrequency }),
      toggleTaste: (taste) => set((state) => ({ tastes: toggle(state.tastes, taste) })),
      load: (answers) => set(answers),
      reset: () => set(initialAnswers),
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
