import { create } from 'zustand';

export interface AuthSession {
  accessToken: string;
  userId: string;
}

interface AuthState {
  accessToken: string | null;
  userId: string | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

// accessToken은 메모리에만 보관한다 (refreshToken은 HttpOnly 쿠키로 관리).
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  userId: null,
  setSession: ({ accessToken, userId }) => set({ accessToken, userId }),
  clearSession: () => set({ accessToken: null, userId: null }),
}));
