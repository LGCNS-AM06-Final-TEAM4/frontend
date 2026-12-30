import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import {
  isOnboardingMock,
  LOCAL_ONBOARDING_OPTIONS,
  onboardingService,
  type OnboardingOptions,
} from '@/services/onboardingService';

export const OPTIONS_STALE_TIME_MS = 1000 * 60 * 30;

const REAL_API_INITIAL_OPTIONS: OnboardingOptions = {
  ...LOCAL_ONBOARDING_OPTIONS,
  cannotEatIngredients: [],
};

export function useOnboardingOptions() {
  return useQuery({
    queryKey: queryKeys.onboarding.options(),
    queryFn: () => onboardingService.getOptions(),
    initialData: () => (isOnboardingMock() ? LOCAL_ONBOARDING_OPTIONS : REAL_API_INITIAL_OPTIONS),
    initialDataUpdatedAt: 0,
    staleTime: OPTIONS_STALE_TIME_MS,
  });
}
