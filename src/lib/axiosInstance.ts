import axios, { AxiosError } from 'axios';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  // TODO(2.8.5): 인증 방식 확정 후 헤더 추가
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  // TODO(2.8.5): 401이면 토큰 재발급, 실패 시 로그인 이동
  (error: AxiosError) => Promise.reject(error),
);
