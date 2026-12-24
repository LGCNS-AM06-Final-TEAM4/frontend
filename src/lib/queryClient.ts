import { QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { ApiError, CLIENT_ERROR_CODE } from './apiError';

// 다시 보내도 결과가 같거나 사용자가 그만둔 요청
const NO_RETRY_CODES = new Set<string>([
  CLIENT_ERROR_CODE.CANCELED,
  CLIENT_ERROR_CODE.SESSION_CHANGED,
]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && NO_RETRY_CODES.has(error.code)) return false;
        const status = error instanceof ApiError ? error.status : undefined;
        if (status && status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

useAuthStore.subscribe((state, prev) => {
  if (!prev.userId || state.userId === prev.userId) return;
  queryClient.clear();
  useCartStore.getState().setCount(0);
});
