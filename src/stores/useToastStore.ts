import { create } from 'zustand';

export type ToastType = 'info' | 'danger' | 'positive' | 'saved' | 'deleted';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface ToastState {
  current: ToastItem | null;
  bottomInset: number;
  extraBottomInset: number;
  show: (toast: Omit<ToastItem, 'id'>) => number;
  hide: (id: number) => void;
  setBottomInset: (px: number) => void;
  setExtraBottomInset: (px: number) => void;
}

let nextId = 0;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  bottomInset: 0,
  extraBottomInset: 0,
  show: (toast) => {
    const id = ++nextId;
    set({ current: { ...toast, id } });
    return id;
  },
  hide: (id) => set((state) => (state.current?.id === id ? { current: null } : state)),
  setBottomInset: (px) => set({ bottomInset: px }),
  setExtraBottomInset: (px) => set({ extraBottomInset: px }),
}));

export const toast = (
  message: string,
  options: Partial<Omit<ToastItem, 'id' | 'message'>> = {},
): number => useToastStore.getState().show({ message, ...options, type: options.type ?? 'info' });
