// 공통 규약 기준, 업무 분기는 error.code로 함
export interface ApiErrorBody {
  code: string;
  message: string;
}

// 성공이면 error는 null, 실패면 data는 null
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorBody | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  isRecord(value) && typeof value.code === 'string' && typeof value.message === 'string';

// CloudFront가 API 에러를 200 + index.html로 바꾸는 경우 등 공통 형식이 아닌 응답 구분용
// 백엔드는 data·error를 null이어도 항상 내려주므로 키가 빠진 응답도 공통 형식으로 보지 않음
export const isApiResponse = (body: unknown): body is ApiResponse<unknown> => {
  if (!isRecord(body) || typeof body.success !== 'boolean' || !('data' in body)) return false;
  return body.success ? body.error === null : isApiErrorBody(body.error);
};
