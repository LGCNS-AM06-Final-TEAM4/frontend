import type { CookMode } from '@/constants/aiCart';
import { isPeopleInRange } from '@/constants/aiCartConditions';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { MOCK_SITUATION_SUMMARY } from '@/mocks/aiCartConditions';
import type { SituationSummary } from '@/pages/ai-cart/conditions/types';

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

export interface SituationResult extends SituationSummary {
  sufficient: boolean;
  cookMode: CookMode;
}

const MOCK_DELAY = 300;
const PEOPLE_PATTERN = /(?<![\d.])(\d+(?:\.\d+)?)\s*(명|인)/;

// TODO: combination-service 상황 추출 API(FN-CMB-009) 나오면 api.post로 교체, 요약과 조건은 목업 고정값
export const extractSituation = async ({ text, cookMode }: SituationRequest) => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));
  const matched = text.match(PEOPLE_PATTERN)?.[1];
  const people = matched === undefined ? undefined : Number(matched);
  return {
    ...MOCK_SITUATION_SUMMARY,
    sufficient: true,
    text: text.trim(),
    cookMode,
    people,
  } satisfies SituationResult;
};

const defaultPeopleKey = (userId: string) => `yorijori:default-people:${userId}`;
const HOUSEHOLD_PEOPLE: Record<string, number> = { ONE: 1, TWO: 2, THREE_FOUR: 4, FIVE_PLUS: 5 };
const FALLBACK_PEOPLE = 4;

// TODO: 사용자 기본 인원 API 나오면 서버 값으로 교체, 온보딩 저장 후에는 저장소가 비워지므로 가구 인원도 사용자 정보 API에서 받기
// TODO: 토큰 재발급 후에도 userId가 복원되면 새로고침 뒤에도 저장한 기본 인원 사용 가능
export const getDefaultPeople = (userId: string | null, householdSize: string | null) => {
  if (userId) {
    try {
      const saved = Number(localStorage.getItem(defaultPeopleKey(userId)));
      if (isPeopleInRange(saved)) return saved;
    } catch {
      /* 저장소를 못 쓰면 가구 인원으로 */
    }
  }
  return (householdSize && HOUSEHOLD_PEOPLE[householdSize]) || FALLBACK_PEOPLE;
};

// TODO: 사용자 기본 인원 저장 API 나오면 api.put으로 교체
export const saveDefaultPeople = (userId: string | null, count: number) => {
  if (!userId || !isPeopleInRange(count)) return;
  try {
    localStorage.setItem(defaultPeopleKey(userId), String(count));
  } catch {
    /* 저장소를 못 쓰면 이번 추천에만 적용 */
  }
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
  new Promise<SituationCardRequest & { requestId: string }>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      if (import.meta.env.DEV && mockError) reject(new Error('mock error'));
      else resolve({ ...request, requestId: generateIdempotencyKey() });
    }, SITUATION_CARD_DELAY);
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer);
      reject(signal.reason);
    });
  });
