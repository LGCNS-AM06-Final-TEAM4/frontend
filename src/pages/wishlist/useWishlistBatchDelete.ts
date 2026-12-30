import {
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';
import { WISHLIST_BATCH_DELETE_MAX, WISHLIST_STALE_CODES } from '@/constants/wishlist';
import { queryKeys, toApiError } from '@/lib';
import type { HomeFeedPage } from '@/services/homeSwipeService';
import {
  BatchDeletePartialError,
  batchDeleteWishes,
  patchHomeWishlistCache,
  syncHomeAuthorityRevision,
  type BatchDeleteWishesRequest,
  type WishListPage,
  type WishState,
} from '@/services/wishService';

export const WISHLIST_BATCH_DELETE_KEY = [...queryKeys.wishes.all, 'batch-delete'] as const;

export type BatchDeleteVariables = BatchDeleteWishesRequest & {
  listQueryKey: QueryKey;
};

export function useWishlistBatchDelete() {
  const qc = useQueryClient();

  return useMutation({
    mutationKey: WISHLIST_BATCH_DELETE_KEY,
    mutationFn: ({ epoch, targets }: BatchDeleteVariables) => batchDeleteWishes({ epoch, targets }),
    onSuccess: async (response, variables) => {
      const removedIds = new Set(variables.targets.map((target) => target.productId));
      variables.targets.forEach(({ productId }) => {
        patchHomeWishlistCache(qc, productId, false);
        qc.setQueryData<WishState>(queryKeys.wishes.status(productId), (prev) =>
          prev ? { ...prev, epoch: response.epoch, wished: false, wishTag: null } : prev,
        );
      });
      syncHomeAuthorityRevision(qc, response.authorityRevision);
      qc.setQueryData<number>(queryKeys.home.wishCount(), response.wishCount);
      qc.setQueriesData<InfiniteData<HomeFeedPage>>(
        { queryKey: [...queryKeys.products.all, 'list'] },
        (cached) => {
          if (!Array.isArray(cached?.pages)) return cached;
          return {
            ...cached,
            pages: cached.pages.map((page) =>
              typeof page?.wishlistCount === 'number'
                ? { ...page, wishlistCount: response.wishCount }
                : page,
            ),
          };
        },
      );
      let needsAwaitRefetch = false;
      qc.setQueriesData<InfiniteData<WishListPage>>(
        { queryKey: [...queryKeys.wishes.all, 'list'] },
        (cached) => {
          if (!cached) return cached;
          let removedInCached = 0;
          const nextPages = cached.pages.map((page) => {
            const nextItems = page.items.filter((item) => !removedIds.has(item.productId));
            removedInCached += page.items.length - nextItems.length;
            return { ...page, items: nextItems };
          });
          const remainingCount = nextPages.reduce((sum, page) => sum + page.items.length, 0);
          const hasUnloadedNextPage = nextPages.at(-1)?.hasNext === true;
          if (remainingCount === 0 && hasUnloadedNextPage) {
            needsAwaitRefetch = true;
            return cached;
          }
          return {
            ...cached,
            pages: nextPages.map((page) => ({
              ...page,
              epoch: response.epoch,
              allCount: response.wishCount,
              totalCount: Math.max(0, page.totalCount - removedInCached),
            })),
          };
        },
      );
      if (needsAwaitRefetch) {
        await qc.invalidateQueries({ queryKey: queryKeys.wishes.all });
        const failedQuery = qc.getQueryCache().find({
          queryKey: variables.listQueryKey,
          exact: true,
        });
        if (failedQuery?.state.status === 'error') {
          failedQuery.setState({ data: undefined });
        }
        return;
      }
      void qc.invalidateQueries({ queryKey: queryKeys.wishes.all });
    },
    onError: (error, variables) => {
      const hasPartialDelete =
        error instanceof BatchDeletePartialError ||
        variables.targets.length > WISHLIST_BATCH_DELETE_MAX;
      if (WISHLIST_STALE_CODES.has(toApiError(error).code) || hasPartialDelete) {
        void qc.invalidateQueries({ queryKey: queryKeys.wishes.all });
      }
      if (hasPartialDelete) {
        void qc.invalidateQueries({ queryKey: [...queryKeys.products.all, 'list'] });
        void qc.invalidateQueries({ queryKey: [...queryKeys.home.all, 'cards'] });
        void qc.invalidateQueries({ queryKey: queryKeys.home.wishCount() });
      }
    },
  });
}
