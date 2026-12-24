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

const MOCK_DELAY = 300;

// TODO: combination-service 상황 추출 API(FN-CMB-009) 나오면 api.post로 교체
export const extractSituation = async ({ text, cookMode }: SituationRequest) => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  return { sufficient: true, text: text.trim(), cookMode } satisfies SituationResult;
};

export interface SituationCardRequest {
  text: string;
  conditions: string[];
}

const SITUATION_CARD_DELAY = 3600;

// TODO: combination-service 상황 카드 생성 API(FN-CMB-011) 나오면 api.post로 교체
export const createSituationCard = (
  request: SituationCardRequest,
  { signal, mockError = false }: { signal: AbortSignal; mockError?: boolean },
) =>
  new Promise<SituationCardRequest>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      if (import.meta.env.DEV && mockError) reject(new Error('mock error'));
      else resolve(request);
    }, SITUATION_CARD_DELAY);
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer);
      reject(signal.reason);
    });
  });
