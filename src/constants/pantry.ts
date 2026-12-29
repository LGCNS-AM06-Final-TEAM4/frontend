import type { PantryCategory } from '@/services/pantryService';

export const PANTRY_CATEGORIES: { id: PantryCategory; label: string }[] = [
  { id: 'basic', label: '기본 양념' },
  { id: 'paste', label: '장류' },
  { id: 'powder', label: '가루 / 소스' },
];

export const PANTRY_COPY = {
  title: '조미료 보관함',
  heading: '우리 집 조미료',
  description: '여기 담긴 건 AI 조합에서 빼고 담아드려요',
  search: '조미료 이름으로 추가하기',
  suggestions: '자주 쓰는 조미료',
  remove: (name: string) => `${name} 빼기`,
  add: (name: string) => `${name} 담기`,
  save: '저장하기',
  emptyTitle: '보관함에 조미료가 없어요',
  emptyDescription: '담아 두면 AI 조합에서 빼 드려요',
  loadError: '조미료 보관함을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const PANTRY_TOAST_COPY = {
  saved: '저장했어요',
  saveFailed: '저장하지 못했어요',
} as const;

export const PANTRY_LEAVE_COPY = {
  title: '저장하지 않고 나갈까요?',
  description: '바꾼 내용은 저장되지 않아요',
  stay: '계속 고르기',
  leave: '나가기',
} as const;
