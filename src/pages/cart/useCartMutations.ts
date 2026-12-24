import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys, toApiError } from '@/lib';
import {
  type Cart,
  removeCartLines,
  removeCombos,
  removeItems,
  updateCartItemQuantity,
  updateQuantity,
} from '@/services/cartService';
import { toast } from '@/stores/useToastStore';

const CART_KEY = queryKeys.cart.detail();

function useOptimisticCart<T>(
  mutationFn: (variables: T) => Promise<void>,
  apply: (cart: Cart, variables: T) => Cart,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onMutate: async (variables: T) => {
      await queryClient.cancelQueries({ queryKey: CART_KEY });
      const previous = queryClient.getQueryData<Cart>(CART_KEY);
      if (previous) queryClient.setQueryData(CART_KEY, apply(previous, variables));
      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(CART_KEY, context.previous);
      toast(toApiError(error).message, { type: 'danger' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: CART_KEY }),
  });
}

export function useCartMutations() {
  const { mutate: changeQuantity } = useOptimisticCart(
    updateCartItemQuantity,
    (cart, { itemId, quantity }) => updateQuantity(cart, itemId, quantity),
  );
  const { mutate: removeLines } = useOptimisticCart(
    removeCartLines,
    (cart, { comboIds = [], itemIds = [] }) => removeItems(removeCombos(cart, comboIds), itemIds),
  );

  return { changeQuantity, removeLines };
}
