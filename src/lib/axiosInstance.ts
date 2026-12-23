import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/stores/useAuthStore';
import { type ApiResponse, isApiResponse } from '@/types/api';
import {
  ApiError,
  CLIENT_ERROR_CODE,
  DEFAULT_MESSAGE,
  messageForStatus,
  toApiError,
} from './apiError';

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
  }
}

// identity-service API-ID-002, refresh token은 HttpOnly 쿠키로 자동 전송
export const REFRESH_PATH = '/v1/auth/token/refresh';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const OAUTH_PATH_PATTERN = /(^|\/)v1\/auth\/oauth\//;

type RetryableConfig = InternalAxiosRequestConfig & {
  _sessionGeneration?: number;
  _retried?: boolean;
  // 인터셉터가 넣은 토큰, 직접 넣은 Authorization과 구분하는 데 씀
  _sessionToken?: string;
};

const setSessionToken = (config: RetryableConfig, token: string) => {
  config.headers.set('Authorization', `Bearer ${token}`);
  config._sessionToken = token;
};

const assertCurrentSession = (generation: number | undefined) => {
  if (generation !== useAuthStore.getState().sessionGeneration) {
    // 클라이언트가 만든 오류라 HTTP 상태를 붙이지 않음 (서버 409 충돌과 구분)
    throw new ApiError(
      CLIENT_ERROR_CODE.SESSION_CHANGED,
      DEFAULT_MESSAGE[CLIENT_ERROR_CODE.SESSION_CHANGED],
    );
  }
};

axiosInstance.interceptors.request.use(
  (config: RetryableConfig) => {
    const { accessToken: token, sessionGeneration } = useAuthStore.getState();
    config._sessionGeneration ??= sessionGeneration;
    assertCurrentSession(config._sessionGeneration);
    // 재발급 요청은 refresh 쿠키로만 인증하므로 만료된 토큰을 싣지 않음
    if (
      token &&
      !config.skipAuthRefresh &&
      !OAUTH_PATH_PATTERN.test(config.url ?? '') &&
      !config.headers.has('Authorization')
    ) {
      setSessionToken(config, token);
    }
    return config;
  },
  (error) => {
    throw error;
  },
  { synchronous: true },
);

let pendingRefresh: { generation: number; promise: Promise<string> } | undefined;

export const refreshAccessToken = () => {
  const generation = useAuthStore.getState().sessionGeneration;
  if (pendingRefresh?.generation === generation) return pendingRefresh.promise;
  const promise = axiosInstance
    .post<ApiResponse<{ accessToken: string }>>(REFRESH_PATH, undefined, {
      skipAuthRefresh: true,
    })
    .then(({ data }) => {
      assertCurrentSession(generation);
      const token = data.data?.accessToken;
      if (!token) throw new ApiError('INVALID_REFRESH_TOKEN', '다시 로그인해 주세요', 401);
      useAuthStore.getState().setAccessToken(token);
      return token;
    })
    .finally(() => {
      if (pendingRefresh?.promise === promise) pendingRefresh = undefined;
    });
  pendingRefresh = { generation, promise };
  return promise;
};

const redirectToLogin = () => {
  useAuthStore.getState().clearSession();
  if (window.location.pathname !== ROUTES.LOGIN) window.location.replace(ROUTES.LOGIN);
};

// 로그인 실패(OAUTH_FAILED)도 401이라 재발급 대상에서 뺌
// 호출하는 쪽이 Authorization을 직접 넣은 요청은 세션 토큰으로 바꿔 보내지 않음
const canRefresh = (config: RetryableConfig | undefined): config is RetryableConfig =>
  !!config &&
  !config.skipAuthRefresh &&
  !config._retried &&
  !OAUTH_PATH_PATTERN.test(config.url ?? '') &&
  (!config.headers.has('Authorization') || !!config._sessionToken);

// 재발급 요청이 401이면 refresh token이 끝난 것, 네트워크·5xx는 세션을 살려 둠
const isSessionExpired = (error: ApiError) => error.status === 401;

axiosInstance.interceptors.response.use(
  (response) => {
    const config = response.config as RetryableConfig;
    // 세션 토큰으로 보낸 응답은 그사이 로그인·로그아웃했으면 버림 (이전 사용자 데이터가 캐시에 남지 않게)
    if (config._sessionToken) assertCurrentSession(config._sessionGeneration);
    const body: unknown = response.data;
    // HTML 등 공통 형식이 아닌 응답은 성공으로 넘기지 않음 (원래 상태 코드는 알 수 없음)
    if (!isApiResponse(body)) {
      if (response.status === 204) return response;
      throw new ApiError(
        CLIENT_ERROR_CODE.INVALID_RESPONSE,
        DEFAULT_MESSAGE[CLIENT_ERROR_CODE.INVALID_RESPONSE],
        response.status,
      );
    }
    // HTTP 2xx여도 success가 false면 실패로 처리
    if (!body.success) {
      throw new ApiError(
        body.error?.code || `HTTP_${response.status}`,
        body.error?.message || messageForStatus(response.status),
        response.status,
      );
    }
    return response;
  },
  async (error) => {
    const config = error.config as RetryableConfig | undefined;
    if (config?._sessionToken) assertCurrentSession(config._sessionGeneration);
    if (error.response?.status !== 401 || !canRefresh(config)) {
      throw toApiError(error);
    }

    assertCurrentSession(config._sessionGeneration);
    config._retried = true;
    // 이 요청이 나간 뒤 다른 요청이 이미 재발급했으면 새 토큰으로 다시 보내기만 함
    const currentToken = useAuthStore.getState().accessToken;
    if (currentToken && config._sessionToken && currentToken !== config._sessionToken) {
      setSessionToken(config, currentToken);
      return axiosInstance(config);
    }

    try {
      const token = await refreshAccessToken();
      assertCurrentSession(config._sessionGeneration);
      setSessionToken(config, token);
    } catch (refreshError) {
      assertCurrentSession(config._sessionGeneration);
      const apiError = toApiError(refreshError);
      if (isSessionExpired(apiError)) redirectToLogin();
      throw apiError;
    }
    return axiosInstance(config);
  },
);

// 공통 응답의 data만 꺼내서 돌려줌, services에서는 이 함수들만 사용 (204는 본문이 없어 undefined)
const unwrap = <T>(promise: Promise<{ data: ApiResponse<T> }>) =>
  promise.then(({ data }) => data?.data as T);

export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>(axiosInstance.get(url, config)),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    unwrap<T>(axiosInstance.post(url, body, config)),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    unwrap<T>(axiosInstance.put(url, body, config)),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    unwrap<T>(axiosInstance.patch(url, body, config)),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    unwrap<T>(axiosInstance.delete(url, config)),
};
