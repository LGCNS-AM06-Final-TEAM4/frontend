import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { LOCAL_ONBOARDING_OPTIONS, onboardingService } from '@/services/onboardingService';

const OPTIONS_STALE_TIME_MS = 1000 * 60 * 30;

export function useOnboardingOptions() {
  return useQuery({
    queryKey: queryKeys.onboarding.options(),
    queryFn: () => onboardingService.getOptions(),
    initialData: LOCAL_ONBOARDING_OPTIONS,
    initialDataUpdatedAt: 0,
    staleTime: OPTIONS_STALE_TIME_MS,
  });
}
