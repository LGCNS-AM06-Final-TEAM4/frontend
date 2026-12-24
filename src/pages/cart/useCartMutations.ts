import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toApiError } from '@/lib';
import {
  type Cart,
  removeCartLines,
  removeCombos,
  removeItems,
  restoreLines,
} from '@/services/cartService';
import { toast } from '@/stores/useToastStore';
import {
  CART_KEY,
  changeQuantity,
  dropPendingQuantity,
  refetchCartWhenIdle,
} from './cartQuantityQueue';

export function useCartMutations() {
  const queryClient = useQueryClient();

  const { mutate: removeLines } = useMutation({
    mutationKey: CART_KEY,
    mutationFn: removeCartLines,
    onMutate: async ({ comboIds = [], itemIds = [] }) => {
      await queryClient.cancelQueries({ queryKey: CART_KEY });
      const previous = queryClient.getQueryData<Cart>(CART_KEY);
      dropPendingQuantity([
        ...itemIds,
        ...(previous?.combos ?? [])
          .filter(({ id }) => comboIds.includes(id))
          .flatMap(({ items }) => items.map(({ id }) => id)),
      ]);
      if (previous) {
        queryClient.setQueryData(CART_KEY, removeItems(removeCombos(previous, comboIds), itemIds));
      }
      return { previous };
    },
    onError: (error, variables, context) => {
      const previous = context?.previous;
      if (previous) {
        queryClient.setQueryData<Cart>(
          CART_KEY,
          (current) => current && restoreLines(current, previous, variables),
        );
      }
      toast(toApiError(error).message, { type: 'danger' });
    },
    onSettled: () => refetchCartWhenIdle(1),
  });

  return { changeQuantity, removeLines, dropPendingQuantity };
}
