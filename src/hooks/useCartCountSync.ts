import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryKeys } from '@/lib';
import { getCart } from '@/services/cartService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';

export function useCartCountSync() {
  const signedIn = useAuthStore((state) => !!state.accessToken);
  const setCount = useCartStore((state) => state.setCount);
  const { data: cart } = useQuery({
    queryKey: queryKeys.cart.detail(),
    queryFn: () => getCart(),
    enabled: signedIn,
  });

  useEffect(() => {
    setCount(cart ? cart.combos.length + cart.items.length : 0);
  }, [cart, setCount]);
}
