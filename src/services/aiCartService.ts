import type { CookMode } from '@/constants/aiCart';

export interface SituationRequest {
  text: string;
  cookMode: CookMode;
}

export interface PopularCombo {
  id: string;
  title: string;
  likes: number;
  image?: string;
}

export interface SituationResult {
  sufficient: boolean;
  text: string;
  cookMode: CookMode;
}

const MIN_SITUATION_LENGTH = 5;
const MOCK_DELAY = 300;

// TODO: combination-service 상황 추출 API(FN-CMB-009) 나오면 api.post로 교체
export const extractSituation = async ({ text, cookMode }: SituationRequest) => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  const trimmed = text.trim();
  return {
    sufficient: trimmed.length >= MIN_SITUATION_LENGTH,
    text: trimmed,
    cookMode,
  } satisfies SituationResult;
};
