import { create } from 'zustand';

interface CartState {
  count: number;
  setCount: (count: number) => void;
}

// 배지용 개수만 보관, 목록은 TanStack Query
export const useCartStore = create<CartState>((set) => ({
  count: 0,
  setCount: (count) => set({ count }),
}));
