import { create } from 'zustand';

export interface AuthSession {
  accessToken: string;
  userId: string;
  nickname?: string;
  // TODO: 프로필 이미지 API 확정 후 로그인 응답 값으로 채우기
  profileImageUrl?: string;
}

interface AuthState {
  sessionGeneration: number;
  accessToken: string | null;
  userId: string | null;
  nickname: string | null;
  profileImageUrl: string | null;
  setSession: (session: AuthSession) => void;
  setAccessToken: (accessToken: string) => void;
  updateProfile: (profile: { nickname: string; profileImageUrl: string | null }) => void;
  clearSession: () => void;
}

// accessToken은 메모리에만 보관한다 (refreshToken은 HttpOnly 쿠키로 관리).
export const useAuthStore = create<AuthState>((set) => ({
  sessionGeneration: 0,
  accessToken: null,
  userId: null,
  nickname: null,
  profileImageUrl: null,
  setSession: ({ accessToken, userId, nickname, profileImageUrl }) =>
    set((state) => ({
      accessToken,
      userId,
      nickname: nickname ?? null,
      profileImageUrl: profileImageUrl ?? null,
      sessionGeneration: state.sessionGeneration + 1,
    })),
  setAccessToken: (accessToken) => set({ accessToken }),
  updateProfile: ({ nickname, profileImageUrl }) => set({ nickname, profileImageUrl }),
  clearSession: () =>
    set((state) => ({
      accessToken: null,
      userId: null,
      nickname: null,
      profileImageUrl: null,
      sessionGeneration: state.sessionGeneration + 1,
    })),
}));
