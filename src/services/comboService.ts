import { MY_COMBO_DRAFT_POLICY } from '@/constants/myCombo';
import { api, ApiError, CLIENT_ERROR_CODE } from '@/lib';
import { DEFAULT_MESSAGE } from '@/lib/apiError';
import { deriveIdempotencyKey } from '@/lib/idempotency';
import { addCartCombination, addMockCartCombination } from '@/services/cartService';
import { checkoutDirect, type DirectCheckoutResponse } from '@/services/orderService';
import { useAuthStore } from '@/stores/useAuthStore';
import { MOCK_ALTERNATIVES, MOCK_COMBOS, MOCK_COMPOSITIONS, MOCK_SEARCH_POOL } from '@/mocks/combo';
import { pickFallbackImage } from '@/utils/comboImage';
import {
  getCombination,
  getCombinationAlternatives,
  saveCombination,
  searchAddableProducts,
  updateCombination,
} from './combinationApi';
import {
  addMockMyCombo,
  isMyComboMock,
  MY_COMBO_PAGE_SIZE,
  isDeletedMockMyCombo,
  isMockMyCombo,
  upsertMockMyCombo,
  withMockImageFallbacks,
} from './comboDetailService';

export interface ComboProduct {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  allergen?: string;
  removed?: boolean;
}

export interface ComboSection {
  id: string;
  label: string;
  title: string;
  items: ComboProduct[];
  addLabel: 'ingredient' | 'product';
}

export interface Combo {
  id: string;
  title: string;
  image?: string;
  version: number;
  savedToMyCombos: boolean;
  totalPrice: number;
  budgetSteps: number[];
  budgetStep: number;
  reason: string;
  sections: ComboSection[];
  pantryExcluded: string[];
  updatedAt: string;
  expiresAt: string;
}

export interface DraftCombo {
  id: string;
  title: string;
  image?: string | null;
  fallbackImageUrl: string | null;
  itemCount: number;
  totalPrice: number;
  updatedAt: string;
  expiresAt: string;
}

export interface ComboDraftSection {
  id: string;
  items: ComboProduct[];
}

export interface ComboDraft {
  title: string;
  budgetStep: number;
  sections: ComboDraftSection[];
}

export interface ComboCandidate {
  productId: string;
  name: string;
  image?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  allergen?: string;
}

export interface ComboAlternatives {
  category: string;
  items: ComboCandidate[];
}

export type AlternativeSort = 'popular' | 'price';

export const sumItems = (sections: ComboDraftSection[]) =>
  sections
    .flatMap(({ items }) => items)
    .reduce((sum, { price, quantity, removed }) => (removed ? sum : sum + price * quantity), 0);

export const activeProductIds = (sections: ComboDraftSection[]) =>
  sections.flatMap(({ items }) =>
    items.filter(({ removed }) => !removed).map(({ productId }) => productId),
  );

const MOCK_DELAY = 400;

const mockCombos = new Map(MOCK_COMBOS.map((combo) => [combo.id, structuredClone(combo)]));
let conflictOnce = false;

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

const delayInSession = async () => {
  const session = useAuthStore.getState().sessionGeneration;
  await delay();
  if (useAuthStore.getState().sessionGeneration !== session) {
    throw new ApiError(
      CLIENT_ERROR_CODE.SESSION_CHANGED,
      DEFAULT_MESSAGE[CLIENT_ERROR_CODE.SESSION_CHANGED],
    );
  }
};

const findCombo = (comboId: string) => {
  const combo = mockCombos.get(comboId);
  if (!combo) throw new ApiError('COMBO_NOT_FOUND', '조합을 찾을 수 없어요', 404);
  return combo;
};

export const getCombo = async (comboId: string): Promise<Combo> => {
  if (!USE_COMBO_MOCK) return getCombination(comboId);
  await delay();
  const combo = findCombo(comboId);
  combo.savedToMyCombos = combo.savedToMyCombos && isMockMyCombo(comboId);
  return structuredClone(combo);
};

interface DraftComboDto {
  combinationId: string | null;
  title: string;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
  itemCount: number;
  totalAmount: number;
  updatedAt: string;
  expiresAt: string;
}

export const getDraftCombos = async ({
  size,
  empty = false,
  fail = false,
  imageFallback = false,
}: { size?: number; empty?: boolean; fail?: boolean; imageFallback?: boolean } = {}): Promise<
  DraftCombo[]
> => {
  if (!isMyComboMock()) {
    const { items } = await api.get<{ items: DraftComboDto[] }>('/v1/my-combinations', {
      params: { tab: 'DRAFT', size: size ?? MY_COMBO_PAGE_SIZE },
    });
    return items.flatMap(({ combinationId, imageUrl, totalAmount, ...item }) =>
      combinationId
        ? [{ ...item, id: combinationId, image: imageUrl, totalPrice: totalAmount }]
        : [],
    );
  }
  await delay();
  if (fail) throw new ApiError('DRAFT_COMBOS_FAILED', '임시 저장한 조합을 불러오지 못했어요', 500);
  if (empty) return [];
  const now = Date.now();
  const drafts = [...mockCombos.values()]
    .filter(
      ({ id, expiresAt, savedToMyCombos }) =>
        !(savedToMyCombos && isMockMyCombo(id)) &&
        !isDeletedMockMyCombo(id) &&
        Date.parse(expiresAt) > now,
    )
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .map(({ id, title, image, sections, updatedAt, expiresAt }) => ({
      id,
      title,
      image,
      fallbackImageUrl: pickFallbackImage(sections.flatMap(({ items }) => items)),
      itemCount: activeProductIds(sections).length,
      totalPrice: sumItems(sections),
      updatedAt,
      expiresAt,
    }))
    .slice(0, size);
  return imageFallback ? withMockImageFallbacks(drafts) : drafts;
};

export const updateCombo = async (
  comboId: string,
  draft: ComboDraft & { version: number },
  { mock }: { mock?: 'save-error' | 'conflict' | null } = {},
): Promise<Combo> => {
  if (!USE_COMBO_MOCK) return updateCombination(comboId, draft);
  await delayInSession();
  if (mock === 'save-error') throw new ApiError('INTERNAL_ERROR', '저장하지 못했어요', 500);
  const combo = findCombo(comboId);
  if (mock === 'conflict' && !conflictOnce) {
    conflictOnce = true;
    combo.version += 1;
    combo.title = `${combo.title} (다른 기기)`;
  }
  if (draft.version !== combo.version) {
    throw new ApiError('COMBO_VERSION_CONFLICT', '다른 곳에서 먼저 바뀌었어요', 409);
  }
  const recomposed = draft.budgetStep !== combo.budgetStep;
  const composition = MOCK_COMPOSITIONS[comboId]?.[draft.budgetStep];
  if (recomposed && !composition) {
    throw new ApiError('COMBO_BUDGET_UNAVAILABLE', '이 금액으로는 조합을 만들 수 없어요', 400);
  }
  combo.title = draft.title;
  combo.budgetStep = draft.budgetStep;
  combo.sections = combo.sections.map((section) => ({
    ...section,
    items:
      (recomposed
        ? composition?.[section.id]
        : draft.sections.find(({ id }) => id === section.id)?.items) ?? section.items,
  }));
  combo.totalPrice = sumItems(combo.sections);
  combo.version += 1;
  combo.updatedAt = new Date().toISOString();
  if (combo.savedToMyCombos && isMockMyCombo(comboId)) upsertSavedMock(combo);
  return structuredClone(combo);
};

export const getAlternatives = async (
  { comboId, itemId, productId }: { comboId: string; itemId: string; productId: string },
  sort: AlternativeSort,
): Promise<ComboAlternatives> => {
  if (!USE_COMBO_MOCK) return getCombinationAlternatives(comboId, itemId, sort);
  await delay();
  const found = Object.values(MOCK_ALTERNATIVES).find(({ items }) =>
    items.some((candidate) => candidate.productId === productId),
  ) ?? { category: '', items: [] };
  const items =
    sort === 'price'
      ? [...found.items].sort((a, b) => a.price - b.price)
      : [...found.items].sort((a, b) => b.reviewCount - a.reviewCount);
  return { category: found.category, items };
};

export const searchProducts = async (
  query: string,
  { comboId, sectionId }: { comboId: string; sectionId: string },
): Promise<ComboCandidate[]> => {
  if (!USE_COMBO_MOCK) return searchAddableProducts(comboId, query, sectionId);
  await delay();
  const keyword = query.trim();
  return MOCK_SEARCH_POOL.filter(({ name }) => name.includes(keyword));
};

const activeItems = (combo: Combo) =>
  combo.sections.flatMap(({ items }) => items).filter(({ removed }) => !removed);

const upsertSavedMock = (combo: Combo) =>
  upsertMockMyCombo({
    id: combo.id,
    title: combo.title,
    image: combo.image,
    isMine: true,
    shared: false,
    hashtags: [],
    likeCount: 0,
    liked: false,
    bookmarked: false,
    items: activeItems(combo).map(({ id, productId, name, price, quantity, image }) => ({
      id,
      productId,
      name,
      price,
      quantity,
      image,
    })),
  });

export const saveToMyCombos = async (comboId: string) => {
  if (!USE_COMBO_MOCK) return saveCombination(comboId);
  await delayInSession();
  const combo = findCombo(comboId);
  combo.savedToMyCombos = true;
  upsertSavedMock(combo);
};

export const USE_COMBO_MOCK =
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const assertNotEmpty = (combo: Combo) => {
  if (activeProductIds(combo.sections).length === 0) {
    throw new ApiError('COMBO_EMPTY', '담긴 상품이 없어요', 400);
  }
};

export const addComboToCart = async (comboId: string, { allergyWarningConfirmed = false } = {}) => {
  if (!USE_COMBO_MOCK) {
    return addCartCombination({
      sourceType: 'AI_COMBINATION',
      sourceId: comboId,
      allergyWarningConfirmed,
    });
  }
  const combo = findCombo(comboId);
  assertNotEmpty(combo);
  return addMockCartCombination({
    comboId,
    title: combo.title,
    author: useAuthStore.getState().nickname ?? '',
    items: activeItems(combo).map(({ productId, name, price, quantity, image }) => ({
      productId,
      name,
      price,
      quantity,
      image,
    })),
  });
};

export const buyCombo = async (
  comboId: string,
  {
    idempotencyKey,
    allergyWarningConfirmed = false,
  }: {
    idempotencyKey: string;
    allergyWarningConfirmed?: boolean;
  },
): Promise<DirectCheckoutResponse> => {
  if (!USE_COMBO_MOCK) {
    return checkoutDirect({ combinationId: comboId, allergyWarningConfirmed }, idempotencyKey);
  }
  await delayInSession();
  const combo = findCombo(comboId);
  assertNotEmpty(combo);
  const id = `mock-${Date.now()}`;
  const orderedAt = new Date().toISOString();
  const purchaseCombinationId = `pc-${id}`;
  addMockMyCombo({
    id: purchaseCombinationId,
    title: combo.title,
    image: combo.image,
    isMine: true,
    shared: false,
    paidAt: orderedAt,
    hashtags: [],
    likeCount: 0,
    liked: false,
    bookmarked: false,
    items: activeItems(combo).map(({ id: itemId, productId, name, price, quantity, image }) => ({
      id: itemId,
      productId,
      name,
      price,
      quantity,
      image,
    })),
  });
  return {
    orderId: id,
    orderedAt,
    paidAmount: sumItems(combo.sections),
    excludedItems: [],
    purchaseCombinationId,
  };
};

export type GenerationJobStatus = 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELED';

export interface GenerationJob {
  jobId: string;
  status: GenerationJobStatus;
  resultId: string | null;
  errorCode: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const mockJobs = new Map<string, GenerationJob>();

useAuthStore.subscribe((state, prev) => {
  if (state.sessionGeneration === prev.sessionGeneration) return;
  mockCombos.clear();
  MOCK_COMBOS.forEach((combo) => mockCombos.set(combo.id, structuredClone(combo)));
  mockJobs.clear();
});

const createMockCombination = (eventCardId: string, title: string) => {
  const template = MOCK_COMBOS[0];
  const id = `${eventCardId}-${Date.now()}`;
  const now = Date.now();
  mockCombos.set(id, {
    ...structuredClone(template),
    id,
    title,
    version: 1,
    savedToMyCombos: false,
    updatedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + MY_COMBO_DRAFT_POLICY.keepDays * DAY_MS).toISOString(),
  });
  MOCK_COMPOSITIONS[id] = structuredClone(MOCK_COMPOSITIONS[MOCK_COMBOS[0].id]);
  return id;
};

const MAX_COMBINATION_ATTEMPTS = 5;

// TODO: 실API만 쓰게 되면 목업 분기(draft-1 구성 복사) 지우기
export const requestCombination = async ({
  requestId,
  eventCardId,
  title,
}: {
  requestId: string;
  eventCardId: string;
  title: string;
}): Promise<Pick<GenerationJob, 'jobId' | 'status'>> => {
  if (!USE_COMBO_MOCK) {
    let job: Pick<GenerationJob, 'jobId' | 'status'> | undefined;
    for (let attempt = 0; attempt < MAX_COMBINATION_ATTEMPTS; attempt += 1) {
      job = await api.post<Pick<GenerationJob, 'jobId' | 'status'>>(
        '/v1/combinations',
        { requestId, eventCardId },
        {
          headers: {
            'Idempotency-Key': await deriveIdempotencyKey(
              `combination:${requestId}:${eventCardId}:${attempt}`,
            ),
          },
        },
      );
      if (job.status !== 'FAILED' && job.status !== 'CANCELED') return job;
    }
    return job!;
  }
  await delayInSession();
  const jobId = `job-${Date.now()}`;
  const resultId = createMockCombination(eventCardId, title);
  mockJobs.set(jobId, { jobId, status: 'SUCCEEDED', resultId, errorCode: null });
  return { jobId, status: 'RUNNING' };
};

export const getGenerationJob = async (jobId: string): Promise<GenerationJob> => {
  if (!USE_COMBO_MOCK) return api.get<GenerationJob>(`/v1/ai-shopping/jobs/${jobId}`);
  await delay();
  const job = mockJobs.get(jobId);
  if (!job) throw new ApiError('JOB_NOT_FOUND', '조합을 만드는 작업을 찾지 못했어요', 404);
  return job;
};

const JOB_POLL_MS = 1000;
const JOB_TIMEOUT_MS = 60 * 1000;

export const waitForJob = async (
  jobId: string,
  { signal, label }: { signal?: AbortSignal; label: string },
) => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < JOB_TIMEOUT_MS) {
    if (signal?.aborted) throw new ApiError('CANCELED', '요청이 취소됐어요');
    const job = await getGenerationJob(jobId);
    if (job.status === 'SUCCEEDED') return job;
    if (job.status === 'FAILED' || job.status === 'CANCELED') {
      throw new ApiError(job.errorCode ?? 'JOB_FAILED', `${label} 만들지 못했어요`, 500);
    }
    await new Promise((resolve) => setTimeout(resolve, JOB_POLL_MS));
  }
  throw new ApiError('JOB_TIMEOUT', `${label} 만드는 데 시간이 오래 걸리고 있어요`, 504);
};

export const waitForCombination = async (jobId: string, signal?: AbortSignal) => {
  const { resultId } = await waitForJob(jobId, { signal, label: '조합을' });
  if (!resultId) throw new ApiError('COMBINATION_FAILED', '조합을 만들지 못했어요', 500);
  return resultId;
};
