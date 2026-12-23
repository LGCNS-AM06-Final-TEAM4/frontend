import { create } from 'zustand';

export interface AuthSession {
  accessToken: string;
  userId: string;
}

interface AuthState {
  sessionGeneration: number;
  accessToken: string | null;
  userId: string | null;
  setSession: (session: AuthSession) => void;
  setAccessToken: (accessToken: string) => void;
  clearSession: () => void;
}

// accessToken은 메모리에만 보관한다 (refreshToken은 HttpOnly 쿠키로 관리).
export const useAuthStore = create<AuthState>((set) => ({
  sessionGeneration: 0,
  accessToken: null,
  userId: null,
  setSession: ({ accessToken, userId }) =>
    set((state) => ({ accessToken, userId, sessionGeneration: state.sessionGeneration + 1 })),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearSession: () =>
    set((state) => ({
      accessToken: null,
      userId: null,
      sessionGeneration: state.sessionGeneration + 1,
    })),
}));
