import { create } from 'zustand';

export interface AuthSession {
  accessToken: string;
  userId: string;
  // TODO: 로그인 응답의 data.user.nickname을 넘기도록 authService·Login 수정 필요
  nickname?: string;
}

interface AuthState {
  sessionGeneration: number;
  accessToken: string | null;
  userId: string | null;
  nickname: string | null;
  setSession: (session: AuthSession) => void;
  setAccessToken: (accessToken: string) => void;
  clearSession: () => void;
}

// accessToken은 메모리에만 보관한다 (refreshToken은 HttpOnly 쿠키로 관리).
export const useAuthStore = create<AuthState>((set) => ({
  sessionGeneration: 0,
  accessToken: null,
  userId: null,
  nickname: null,
  setSession: ({ accessToken, userId, nickname }) =>
    set((state) => ({
      accessToken,
      userId,
      nickname: nickname ?? null,
      sessionGeneration: state.sessionGeneration + 1,
    })),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearSession: () =>
    set((state) => ({
      accessToken: null,
      userId: null,
      nickname: null,
      sessionGeneration: state.sessionGeneration + 1,
    })),
}));
