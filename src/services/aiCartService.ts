import type { CookMode } from '@/constants/aiCart';
import {
  ANY_OPTION,
  BUDGET_PRESETS,
  COOK_TIMES,
  isPeopleInRange,
  PLACE_PRESETS,
  TIME_SLOTS,
} from '@/constants/aiCartConditions';
import { api } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { MOCK_POPULAR_COMBOS } from '@/mocks/aiCart';
import { MOCK_SITUATION_SUMMARY } from '@/mocks/aiCartConditions';
import type {
  CookTime,
  SituationConditions,
  SituationSummary,
  TimeSlot,
} from '@/pages/ai-cart/conditions/types';
import { USE_COMBO_MOCK, waitForJob } from '@/services/comboService';

export interface SituationRequest {
  text: string;
  cookMode: CookMode;
  inputType?: 'TEXT' | 'VOICE';
}

export interface PopularCombo {
  id: string;
  title: string;
  likes: number;
  image?: string;
}

interface PopularCombinationDto {
  feedId: string;
  imageUrl: string | null;
  title: string;
  likeCount: number;
}

const POPULAR_COMBO_SIZE = 10;

export const getPopularCombos = async (): Promise<PopularCombo[]> => {
  if (USE_COMBO_MOCK) return MOCK_POPULAR_COMBOS;
  const { items } = await api.get<{ items: PopularCombinationDto[] }>(
    '/v1/feeds/popular-combinations',
    { params: { size: POPULAR_COMBO_SIZE } },
  );
  return items.map((item) => ({
    id: item.feedId,
    title: item.title,
    likes: item.likeCount,
    image: item.imageUrl ?? undefined,
  }));
};

export interface SituationResult extends SituationSummary {
  sufficient: boolean;
  cookMode: CookMode;
  requestId?: string;
  defaultPeople?: number;
}

type TimeOfDay = 'MORNING' | 'LUNCH' | 'DINNER' | 'NIGHT' | 'ANY';
type BudgetType = 'UNDER_20000' | 'UNDER_30000' | 'UNDER_50000' | 'CUSTOM' | 'ANY';
type CookingTime = 'ANY' | 'WITHIN_30M' | 'WITHIN_1H';

interface ServerConditions {
  headcount?: number | null;
  date?: string | null;
  timeOfDay?: TimeOfDay;
  place?: string | null;
  budget?: { type?: BudgetType; amountKrw?: number | null };
  dishes?: string[];
  excludes?: string[];
  cookingTime?: CookingTime;
  situation?: string | null;
}

interface AiShoppingRequest {
  requestId: string;
  utterance: string;
  conditions: ServerConditions;
  missingFields: ('SITUATION' | 'HEADCOUNT')[];
  defaultHeadcount?: number | null;
}

const COOK_MODE_TO_SERVER: Record<CookMode, 'COOK' | 'PREPARED'> = {
  COOK: 'COOK',
  READY: 'PREPARED',
};

const TIME_OF_DAYS: TimeOfDay[] = ['MORNING', 'LUNCH', 'DINNER', 'NIGHT', 'ANY'];
const COOKING_TIMES: CookingTime[] = ['ANY', 'WITHIN_30M', 'WITHIN_1H'];
const BUDGET_TYPES: BudgetType[] = ['UNDER_20000', 'UNDER_30000', 'UNDER_50000', 'ANY'];
const PLACE_CODES = ['HOME', 'PARK', 'CAMPING', 'OFFICE', 'SCHOOL'];
const CUSTOM_BUDGET_PATTERN = /^([\d,]+)\s*원/;

const toTimeSlot = (value: TimeOfDay = 'ANY'): TimeSlot => TIME_SLOTS[TIME_OF_DAYS.indexOf(value)];
const toCookTime = (value: CookingTime = 'ANY'): CookTime =>
  COOK_TIMES[COOKING_TIMES.indexOf(value)];

const toBudgetLabel = (budget: ServerConditions['budget']) => {
  if (!budget?.type || budget.type === 'ANY') return undefined;
  if (budget.type === 'CUSTOM') {
    return budget.amountKrw ? `${budget.amountKrw.toLocaleString()}원 이하` : undefined;
  }
  return BUDGET_PRESETS[BUDGET_TYPES.indexOf(budget.type)];
};

const toPlaceLabel = (place?: string | null) => {
  if (!place) return undefined;
  const index = PLACE_CODES.indexOf(place);
  return index >= 0 ? PLACE_PRESETS[index] : place;
};

const toPlaceCode = (place?: string) => {
  if (!place) return null;
  const index = PLACE_PRESETS.indexOf(place as (typeof PLACE_PRESETS)[number]);
  return index >= 0 ? PLACE_CODES[index] : place;
};

const toServerBudget = (label?: string): ServerConditions['budget'] => {
  if (!label || label === ANY_OPTION) return { type: 'ANY', amountKrw: null };
  const preset = BUDGET_PRESETS.indexOf(label as (typeof BUDGET_PRESETS)[number]);
  if (preset >= 0) return { type: BUDGET_TYPES[preset], amountKrw: null };
  const amount = Number(label.match(CUSTOM_BUDGET_PATTERN)?.[1].replaceAll(',', ''));
  return amount > 0 ? { type: 'CUSTOM', amountKrw: amount } : { type: 'ANY', amountKrw: null };
};

const toConditions = (server: ServerConditions): SituationConditions => {
  const cookTime = toCookTime(server.cookingTime);
  return {
    date:
      server.date || (server.timeOfDay && server.timeOfDay !== 'ANY')
        ? { date: server.date ?? undefined, timeSlot: toTimeSlot(server.timeOfDay) }
        : undefined,
    place: toPlaceLabel(server.place),
    budget: toBudgetLabel(server.budget),
    dishes: server.dishes?.length ? server.dishes : undefined,
    exclude:
      server.excludes?.length || cookTime !== ANY_OPTION
        ? { ingredients: server.excludes ?? [], cookTime }
        : undefined,
  };
};

const toServerConditions = (conditions: SituationConditions, people?: number) => ({
  headcount: people ?? null,
  date: conditions.date?.date ?? null,
  timeOfDay: TIME_OF_DAYS[TIME_SLOTS.indexOf(conditions.date?.timeSlot ?? ANY_OPTION)],
  place: toPlaceCode(conditions.place),
  budget: toServerBudget(conditions.budget),
  dishes: conditions.dishes ?? [],
  excludes: conditions.exclude?.ingredients ?? [],
  cookingTime: COOKING_TIMES[COOK_TIMES.indexOf(conditions.exclude?.cookTime ?? ANY_OPTION)],
});

const MOCK_DELAY = 300;
const PEOPLE_PATTERN = /(?<![\d.])(\d+(?:\.\d+)?)\s*(명|인)/;

export const extractSituation = async ({
  text,
  cookMode,
  inputType = 'TEXT',
}: SituationRequest): Promise<SituationResult> => {
  if (!USE_COMBO_MOCK) {
    const request = await api.post<AiShoppingRequest>('/v1/ai-shopping/requests', {
      inputType,
      utterance: text.trim(),
      cookMode: COOK_MODE_TO_SERVER[cookMode],
    });
    const { headcount, situation } = request.conditions;
    return {
      text: request.utterance,
      summary: situation ?? request.utterance,
      people: headcount ?? undefined,
      conditions: toConditions(request.conditions),
      sufficient: !request.missingFields.includes('SITUATION'),
      cookMode,
      requestId: request.requestId,
      defaultPeople: request.defaultHeadcount ?? undefined,
    };
  }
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
  requestId?: string;
  situation?: SituationConditions;
  people?: number;
  saveAsDefault?: boolean;
}

const SITUATION_CARD_DELAY = 3600;

const confirmSituation = async (
  { requestId, situation = {}, people, saveAsDefault = false }: SituationCardRequest,
  signal: AbortSignal,
) => {
  if (!requestId) throw new Error('requestId is missing');
  await api.patch(
    `/v1/ai-shopping/requests/${requestId}/conditions`,
    {
      ...toServerConditions(situation, people),
      confirm: true,
      ...(saveAsDefault && { saveHeadcountAsDefault: true }),
    },
    { headers: { 'Idempotency-Key': generateIdempotencyKey() }, signal },
  );
  const job = await api.post<{ jobId: string }>(
    `/v1/ai-shopping/requests/${requestId}/event-cards`,
    undefined,
    { headers: { 'Idempotency-Key': generateIdempotencyKey() }, signal },
  );
  await waitForJob(job.jobId, { signal, label: '상황 카드를' });
  return requestId;
};

export const createSituationCard = async (
  request: SituationCardRequest,
  { signal, mockError = false }: { signal: AbortSignal; mockError?: boolean },
): Promise<SituationCardRequest & { requestId: string }> => {
  if (!USE_COMBO_MOCK) return { ...request, requestId: await confirmSituation(request, signal) };
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      if (import.meta.env.DEV && mockError) reject(new Error('mock error'));
      else resolve({ ...request, requestId: generateIdempotencyKey() });
    }, SITUATION_CARD_DELAY);
    signal.addEventListener('abort', onAbort, { once: true });
  });
};
