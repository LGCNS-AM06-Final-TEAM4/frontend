import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryKeys } from '@/lib';
import { getCart, getCartCount } from '@/services/cartService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';

export function useCartCountSync() {
  const signedIn = useAuthStore((state) => !!state.accessToken);
  const setCount = useCartStore((state) => state.setCount);
  const { data: count, dataUpdatedAt: countUpdatedAt } = useQuery({
    queryKey: queryKeys.cart.count(),
    queryFn: getCartCount,
    enabled: signedIn,
  });
  const { data: cart, dataUpdatedAt: cartUpdatedAt } = useQuery({
    queryKey: queryKeys.cart.detail(),
    queryFn: () => getCart(),
    enabled: false,
  });

  useEffect(() => {
    if (!signedIn) setCount(0);
    else if (cart && cartUpdatedAt >= countUpdatedAt)
      setCount(cart.combos.length + cart.items.length);
    else if (count !== undefined) setCount(count);
  }, [signedIn, count, countUpdatedAt, cart, cartUpdatedAt, setCount]);
}
