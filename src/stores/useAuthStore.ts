import { create } from 'zustand';

export interface AuthSession {
  accessToken: string;
  userId: string;
  // TODO: 로그인 응답의 data.user.nickname을 넘기도록 authService·Login 수정 필요
  nickname?: string;
}

interface AuthState {
  accessToken: string | null;
  userId: string | null;
  nickname: string | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

// accessToken은 메모리에만 보관한다 (refreshToken은 HttpOnly 쿠키로 관리).
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  userId: null,
  nickname: null,
  setSession: ({ accessToken, userId, nickname }) =>
    set({ accessToken, userId, nickname: nickname ?? null }),
  clearSession: () => set({ accessToken: null, userId: null, nickname: null }),
}));
