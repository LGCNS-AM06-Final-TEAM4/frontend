import { isAxiosError } from 'axios';
import { isApiResponse } from '@/types/api';

// 서버 에러는 백엔드 ErrorCode를 그대로, 응답을 못 받은 경우는 FE 코드를 씀
export const CLIENT_ERROR_CODE = {
  NETWORK: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  // 화면 이동 등으로 요청을 취소한 경우, 사용자에게 알릴 오류가 아님
  CANCELED: 'CANCELED',
  // 로그인·로그아웃으로 세션이 바뀐 뒤 도착한 이전 세션의 응답
  SESSION_CHANGED: 'SESSION_CHANGED',
  UNKNOWN: 'UNKNOWN_ERROR',
} as const;

export const DEFAULT_MESSAGE = {
  [CLIENT_ERROR_CODE.NETWORK]: '인터넷 연결을 확인해 주세요',
  [CLIENT_ERROR_CODE.TIMEOUT]: '응답이 늦어지고 있어요. 잠시 후 다시 시도해 주세요',
  [CLIENT_ERROR_CODE.INVALID_RESPONSE]: '문제가 생겼어요. 잠시 후 다시 시도해 주세요',
  [CLIENT_ERROR_CODE.CANCELED]: '요청이 취소됐어요',
  [CLIENT_ERROR_CODE.SESSION_CHANGED]: '로그인 상태가 바뀌었어요. 다시 시도해 주세요',
  [CLIENT_ERROR_CODE.UNKNOWN]: '문제가 생겼어요. 잠시 후 다시 시도해 주세요',
};

const STATUS_MESSAGE: Record<number, string> = {
  400: '요청 내용을 다시 확인해 주세요',
  401: '다시 로그인해 주세요',
  403: '접근 권한이 없어요',
  404: '페이지를 찾을 수 없어요',
  409: '다른 곳에서 먼저 바뀌었어요',
};

const SERVER_ERROR_MESSAGE = '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요';

export class ApiError extends Error {
  readonly code: string;
  // 응답을 받지 못했으면 undefined
  readonly status?: number;

  constructor(code: string, message: string, status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }

  get isNetworkError() {
    return this.code === CLIENT_ERROR_CODE.NETWORK || this.code === CLIENT_ERROR_CODE.TIMEOUT;
  }
}

export const messageForStatus = (status: number) =>
  STATUS_MESSAGE[status] ?? (status >= 500 ? SERVER_ERROR_MESSAGE : DEFAULT_MESSAGE.UNKNOWN_ERROR);

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;
  if (!isAxiosError(error)) {
    return new ApiError(CLIENT_ERROR_CODE.UNKNOWN, DEFAULT_MESSAGE.UNKNOWN_ERROR, undefined, {
      cause: error,
    });
  }

  if (error.code === 'ERR_CANCELED') {
    return new ApiError(
      CLIENT_ERROR_CODE.CANCELED,
      DEFAULT_MESSAGE[CLIENT_ERROR_CODE.CANCELED],
      undefined,
      { cause: error },
    );
  }

  if (!error.response) {
    const code =
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        ? CLIENT_ERROR_CODE.TIMEOUT
        : CLIENT_ERROR_CODE.NETWORK;
    return new ApiError(code, DEFAULT_MESSAGE[code], undefined, { cause: error });
  }

  const { status, data } = error.response;
  // Gateway 단 오류 등으로 본문이 공통 형식이 아닐 수 있음
  const body = isApiResponse(data) ? data.error : undefined;
  return new ApiError(
    body?.code || `HTTP_${status}`,
    body?.message || messageForStatus(status),
    status,
    { cause: error },
  );
};
