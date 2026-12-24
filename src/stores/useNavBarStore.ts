import { create } from 'zustand';

interface NavBarState {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}

export const useNavBarStore = create<NavBarState>((set) => ({
  hidden: false,
  setHidden: (hidden) => set({ hidden }),
}));
