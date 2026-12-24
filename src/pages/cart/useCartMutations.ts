import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { queryKeys, toApiError } from '@/lib';
import {
  type Cart,
  removeCartLines,
  removeCombos,
  removeItems,
  restoreLines,
  updateCartItemQuantity,
  updateQuantity,
} from '@/services/cartService';
import { toast } from '@/stores/useToastStore';

const CART_KEY = queryKeys.cart.detail();
const QUANTITY_DEBOUNCE_MS = 400;

export function useCartMutations() {
  const queryClient = useQueryClient();
  const timers = useRef(new Map<string, number>());
  const latest = useRef(new Map<string, number>());
  const queue = useRef<Promise<void>>(Promise.resolve());
  const inFlight = useRef(0);

  const refetchWhenIdle = useCallback(
    (ownMutations = 0) => {
      const idle =
        timers.current.size === 0 &&
        inFlight.current === 0 &&
        queryClient.isMutating({ mutationKey: CART_KEY }) <= ownMutations;
      if (idle) queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
    [queryClient],
  );

  const dropPendingQuantity = (itemIds: string[]) => {
    for (const itemId of itemIds) {
      window.clearTimeout(timers.current.get(itemId));
      timers.current.delete(itemId);
      latest.current.delete(itemId);
    }
  };

  const sendQuantity = useCallback(
    (itemId: string) => {
      const quantity = latest.current.get(itemId);
      latest.current.delete(itemId);
      timers.current.delete(itemId);
      if (quantity === undefined) return;
      inFlight.current += 1;
      queue.current = queue.current
        .then(() => updateCartItemQuantity({ itemId, quantity }))
        .catch((error) => {
          toast(toApiError(error).message, { type: 'danger' });
        })
        .finally(() => {
          inFlight.current -= 1;
          refetchWhenIdle(0);
        });
    },
    [refetchWhenIdle],
  );

  const changeQuantity = useCallback(
    ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      queryClient.cancelQueries({ queryKey: CART_KEY });
      queryClient.setQueryData<Cart>(
        CART_KEY,
        (cart) => cart && updateQuantity(cart, itemId, quantity),
      );
      latest.current.set(itemId, quantity);
      window.clearTimeout(timers.current.get(itemId));
      timers.current.set(
        itemId,
        window.setTimeout(() => sendQuantity(itemId), QUANTITY_DEBOUNCE_MS),
      );
    },
    [queryClient, sendQuantity],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const [itemId, timer] of pending) {
        window.clearTimeout(timer);
        sendQuantity(itemId);
      }
    };
  }, [sendQuantity]);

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
    onSettled: () => refetchWhenIdle(1),
  });

  return { changeQuantity, removeLines, dropPendingQuantity };
}
