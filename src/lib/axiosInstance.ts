import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/stores/useAuthStore';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const OAUTH_PATH_PATTERN = /(^|\/)v1\/auth\/oauth\//;

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token && !OAUTH_PATH_PATTERN.test(config.url ?? '') && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  // TODO(2.8.5): 401이면 토큰 재발급, 실패 시 로그인 이동
  (error: AxiosError) => Promise.reject(error),
);
