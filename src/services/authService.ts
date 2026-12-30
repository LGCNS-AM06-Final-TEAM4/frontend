import { ROUTES } from '@/constants/routes';
import { ApiError } from '@/lib/apiError';
import { axiosInstance } from '@/lib/axiosInstance';
import type { ApiResponse } from '@/types/api';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_LOGIN_ENDPOINT = '/v1/auth/oauth/GOOGLE/login';
const OAUTH_STATE_KEY = 'yorijori:google-oauth-state';
const DEV_MOCK_FAILURE_CODE = 'mock-503';

export interface GoogleLoginRequest {
  authorizationCode: string;
  redirectUri: string;
}
export interface GoogleLoginResult {
  accessToken: string;
  userId: string;
  nickname: string;
  profileImageUrl: string | null;
  isNewUser: boolean;
  onboardingCompleted: boolean;
}

export class AuthApiError extends Error {
  readonly code: string;
  readonly status?: number;
  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = 'AuthApiError';
    this.code = code;
    this.status = status;
  }
}

const DEV_MOCK_PROFILES = {
  'mock-new': ['dev-user-new', '새요리사', true, false],
  'mock-existing': ['dev-user-existing', '기존요리사', false, true],
  'mock-incomplete': ['dev-user-incomplete', '온보딩요리사', false, false],
} as const;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

const parseGoogleLoginResult = (raw: unknown): GoogleLoginResult => {
  if (!isRecord(raw) || !isRecord(raw.user))
    throw new AuthApiError('INVALID_RESPONSE', '응답 형식이 올바르지 않아요.');
  const { accessToken, isNewUser, onboardingCompleted } = raw;
  const { userId, nickname, profileImageUrl } = raw.user;
  if (
    typeof accessToken !== 'string' ||
    !accessToken.trim() ||
    typeof userId !== 'string' ||
    !userId.trim() ||
    typeof nickname !== 'string' ||
    !nickname.trim() ||
    (profileImageUrl !== undefined &&
      profileImageUrl !== null &&
      typeof profileImageUrl !== 'string') ||
    typeof isNewUser !== 'boolean' ||
    typeof onboardingCompleted !== 'boolean'
  ) {
    throw new AuthApiError('INVALID_RESPONSE', '로그인 응답 필드가 누락되었어요.');
  }
  const normalizedProfileImageUrl =
    typeof profileImageUrl === 'string' && profileImageUrl.trim().length > 0
      ? profileImageUrl.trim()
      : null;
  return {
    accessToken,
    userId,
    nickname,
    profileImageUrl: normalizedProfileImageUrl,
    isNewUser,
    onboardingCompleted,
  };
};

const getGoogleClientId = () => import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';
export const isGoogleOAuthConfigured = () => getGoogleClientId().length > 0;
export const getGoogleRedirectUri = () =>
  import.meta.env.VITE_GOOGLE_REDIRECT_URI?.trim() || `${window.location.origin}${ROUTES.LOGIN}`;

export const createGoogleAuthUrl = () => {
  const clientId = getGoogleClientId();
  if (!clientId) throw new AuthApiError('OAUTH_NOT_CONFIGURED', 'Google OAuth 설정이 필요해요.');
  const state =
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
          b.toString(16).padStart(2, '0'),
        ).join('');
  sessionStorage.setItem(OAUTH_STATE_KEY, state);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
};
export const verifyAndConsumeOAuthState = (receivedState: string | null) => {
  const expectedState = sessionStorage.getItem(OAUTH_STATE_KEY);
  if (!expectedState || !receivedState || expectedState !== receivedState) return false;
  sessionStorage.removeItem(OAUTH_STATE_KEY);
  return true;
};
export const isDevMockCode = (code: string) =>
  import.meta.env.DEV &&
  !isGoogleOAuthConfigured() &&
  (code === DEV_MOCK_FAILURE_CODE || code in DEV_MOCK_PROFILES);
export const resolveDevMockCode = (scenario: string | null) => {
  if (scenario === 'cancel') return null;
  if (scenario === 'error') return DEV_MOCK_FAILURE_CODE;
  return scenario === 'existing' || scenario === 'incomplete' ? `mock-${scenario}` : 'mock-new';
};
export const resolvePostLoginRoute = ({
  isNewUser,
  onboardingCompleted,
}: Pick<GoogleLoginResult, 'isNewUser' | 'onboardingCompleted'>) =>
  isNewUser || !onboardingCompleted ? ROUTES.ONBOARDING_TYPE : ROUTES.HOME;

export const loginWithGoogleCode = async (
  payload: GoogleLoginRequest,
): Promise<GoogleLoginResult> => {
  if (import.meta.env.DEV && !isGoogleOAuthConfigured()) {
    if (payload.authorizationCode === DEV_MOCK_FAILURE_CODE) {
      throw new AuthApiError('SERVICE_UNAVAILABLE', '온보딩 상태를 확인할 수 없어요.', 503);
    }
    if (payload.authorizationCode in DEV_MOCK_PROFILES) {
      const [userId, nickname, isNewUser, onboardingCompleted] =
        DEV_MOCK_PROFILES[payload.authorizationCode as keyof typeof DEV_MOCK_PROFILES];
      return {
        accessToken: 'dev-mock-access-token',
        userId,
        nickname,
        profileImageUrl: null,
        isNewUser,
        onboardingCompleted,
      };
    }
  }
  try {
    const { data: body, status } = await axiosInstance.post<ApiResponse<unknown>>(
      GOOGLE_LOGIN_ENDPOINT,
      payload,
    );
    if (!isRecord(body) || body.success !== true || body.data === null) {
      const err = isRecord(body) && isRecord(body.error) ? body.error : null;
      throw new AuthApiError(
        typeof err?.code === 'string' ? err.code : 'LOGIN_FAILED',
        typeof err?.message === 'string' ? err.message : '로그인에 실패했어요.',
        status,
      );
    }
    return parseGoogleLoginResult(body.data);
  } catch (error) {
    if (error instanceof AuthApiError) throw error;
    // 인터셉터가 HTTP·네트워크 오류를 ApiError로 바꿔서 넘김
    if (error instanceof ApiError) throw new AuthApiError(error.code, error.message, error.status);
    throw new AuthApiError('UNKNOWN_ERROR', '알 수 없는 로그인 오류가 발생했어요.');
  }
};
