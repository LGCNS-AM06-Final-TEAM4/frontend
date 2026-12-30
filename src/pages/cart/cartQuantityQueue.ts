import { queryClient, queryKeys, toApiError } from '@/lib';
import { type Cart, updateCartItemQuantity, updateQuantity } from '@/services/cartService';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/stores/useToastStore';

export const CART_KEY = queryKeys.cart.detail();
const QUANTITY_DEBOUNCE_MS = 400;

const timers = new Map<string, number>();
const latest = new Map<string, number>();
const epochs = new Map<string, number>();
let queue: Promise<void> = Promise.resolve();
let inFlight = 0;
let failedWrites = 0;

export const refetchCartWhenIdle = (ownMutations = 0) => {
  const idle =
    timers.size === 0 &&
    inFlight === 0 &&
    queryClient.isMutating({ mutationKey: CART_KEY }) <= ownMutations;
  if (idle) queryClient.invalidateQueries({ queryKey: CART_KEY });
};

const epochOf = (itemId: string) => epochs.get(itemId) ?? 0;

export const dropPendingQuantity = (itemIds: string[]) => {
  for (const itemId of itemIds) {
    epochs.set(itemId, epochOf(itemId) + 1);
    window.clearTimeout(timers.get(itemId));
    timers.delete(itemId);
    latest.delete(itemId);
  }
};

const sessionGeneration = () => useAuthStore.getState().sessionGeneration;

const sendQuantity = (itemId: string) => {
  const quantity = latest.get(itemId);
  latest.delete(itemId);
  timers.delete(itemId);
  if (quantity === undefined) return;
  const generation = sessionGeneration();
  const epoch = epochOf(itemId);
  inFlight += 1;
  queue = queue
    .then(() => {
      if (generation !== sessionGeneration() || epoch !== epochOf(itemId)) return;
      return updateCartItemQuantity({ itemId, quantity });
    })
    .catch((error) => {
      failedWrites += 1;
      toast(toApiError(error).message, { type: 'danger' });
    })
    .finally(() => {
      inFlight -= 1;
      refetchCartWhenIdle(0);
    });
};

useAuthStore.subscribe((state, prev) => {
  if (state.userId !== prev.userId) dropPendingQuantity([...timers.keys()]);
});

export const flushPendingQuantity = async () => {
  const failedBefore = failedWrites;
  [...timers.keys()].forEach((itemId) => {
    window.clearTimeout(timers.get(itemId));
    sendQuantity(itemId);
  });
  await queue;
  return failedWrites === failedBefore;
};

export const changeQuantity = ({ itemId, quantity }: { itemId: string; quantity: number }) => {
  queryClient.cancelQueries({ queryKey: CART_KEY });
  queryClient.setQueryData<Cart>(
    CART_KEY,
    (cart) => cart && updateQuantity(cart, itemId, quantity),
  );
  latest.set(itemId, quantity);
  window.clearTimeout(timers.get(itemId));
  timers.set(
    itemId,
    window.setTimeout(() => sendQuantity(itemId), QUANTITY_DEBOUNCE_MS),
  );
};
