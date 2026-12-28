import type { DislikeReason } from '@/stores/useSwipeStore';

export const DISLIKE_REASON_LABEL: Record<DislikeReason, string> = {
  TOO_EXPENSIVE: '비싸요',
  CANNOT_EAT: '못 먹어요',
  JUST_DISLIKE: '그냥 별로예요',
};

export const DISLIKE_SHEET_COPY = {
  reason: { title: '어떤 점이 별로였나요?', description: '고른 내용은 다음 추천에 반영돼요' },
  ingredient: {
    title: '못 먹는 재료를 골라 주세요',
    description: '고른 재료가 든 상품은 홈에서 보여드리지 않아요',
  },
  noIngredients: '재료 정보가 없어요. 반영하면 이 상품만 보여드리지 않아요',
  submit: '반영하기',
} as const;

export const EXCLUDED_EMPTY = [
  'sleep',
  '제외한 재료를 빼면 볼 수 있는 상품이 없어요',
  '마이페이지 취향 관리에서 제외 설정을 바꿀 수 있어요',
  '',
] as const;

export const DISLIKE_TOAST_MS = 4000;
export const STEP_CHANGE_GUARD_MS = 400;
