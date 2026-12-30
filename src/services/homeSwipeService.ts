import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { api, ApiError, toApiError } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { queryKeys } from '@/lib/queryKeys';
import { addCartItem } from '@/services/cartService';
import { getWishAllCount, getWishStatus, toggleWish } from '@/services/wishService';
import { useAuthStore } from '@/stores/useAuthStore';
import type { DislikeReason, SwipeDirection, SwipeFeed } from '@/stores/useSwipeStore';

export interface HomeSwipeIngredient {
  semanticId: string;
  name: string;
}

export type HomeSlotType = 'PERSONAL' | 'EXPLORE' | 'POPULAR';
export type HomePresentationKind = 'FIRST' | 'RESUME' | 'RESTORE';
export type HomeGuideCode = 'HOME_INTRO' | 'FIRST_UNLOCK_MODAL' | 'TASTE_TAB_COACHMARK';
export type HomeGuideAction = 'SHOWN' | 'COMPLETED' | 'SKIPPED' | 'LATER';
export type HomeGuideClaim = { guideCode: HomeGuideCode; claimToken: string };
export type HomeUnlockStatus = {
  likeCount: number;
  target: number;
  status: 'LOCKED' | 'UNLOCKED';
  firstUnlockModalPending: boolean;
};
export type HomeUnlockProgress = HomeUnlockStatus & { unlockedNow: boolean };
export interface HomeCardDto extends Omit<HomeListProduct, 'imageUrl' | 'reviewCount'> {
  brand: string | null;
  imageUrls: string[];
  reviewCount: number | null;
  wished: boolean;
  cardToken: string;
  slotType: HomeSlotType;
  requestedSlotType: HomeSlotType;
  relaxationLevel: number;
  reasonAvailable: boolean;
  presentationKind: HomePresentationKind;
  ingredients?: HomeSwipeIngredient[];
}

export interface HomeSwipeProduct {
  id: string;
  skuId?: string;
  cardToken?: string;
  slotType?: HomeSlotType;
  requestedSlotType?: HomeSlotType;
  relaxationLevel?: number;
  reasonAvailable?: boolean;
  presentationKind?: HomePresentationKind;
  brand: string;
  name: string;
  category: string;
  rating: number | null;
  reviewCount: number | null;
  price: number;
  originalPrice: number;
  discountRate: number;
  images: string[];
  ingredients?: HomeSwipeIngredient[];
  rankBadge?: { label: string; rank: string };
  isWished: boolean;
  soldOut: boolean;
}

export type HomeFeedParams = {
  feed: SwipeFeed;
  categoryId: string | null;
  anchorProductId: string | null;
  cursor?: string | null;
};
export type HomeFeedPage = {
  items: HomeSwipeProduct[];
  wishlistCount: number;
  nextCursor: string | null;
  exhausted: boolean;
};

export type HomeCategory = { categoryId: string | null; name: string; order: number };

export type HomeScope = {
  mode: 'POPULAR' | 'PERSONAL';
  categoryId: string | null;
  view: 'CARD' | 'LIST';
};

// 버전 값은 JSON 문자열로 오가므로 숫자로 바꾸지 않음
type HomeSessionVersion = { sessionId: string; scopeGeneration: string; epoch: string };
export type HomeSwipeSessionContext = HomeSessionVersion & { expectedAuthorityRevision: string };
type HomeCmd = Partial<HomeSwipeSessionContext> & { commandId?: string };
type GuideReq = { claimToken: string; commandId?: string };
type ProductCmd = HomeCmd & { productId: string; cardToken?: string };

export type HomeScopeRequest = HomeScope &
  Partial<HomeSessionVersion> & {
    commandId: string;
    expectedAuthorityRevision?: string;
    anchorProductId?: string;
    snapshotVersion?: string;
    restart?: boolean;
    takeover?: boolean;
  };

export type HomeScopeResponse = Omit<HomeScope, 'view'> &
  HomeSessionVersion & {
    authorityRevision: string;
    snapshotVersion: string;
    stagedSafety: { safetyActionId: string } | null;
    cards?: HomeSwipeProduct[];
    nextCursor?: string | null;
    exhausted?: boolean;
    pendingActionId?: string | null;
    confirmedActionId?: string | null;
    guideClaims?: HomeGuideClaim[];
    unlock?: HomeUnlockProgress;
  };

export type HomeSession = HomeScopeResponse & Pick<HomeScope, 'view'> & { isMock?: boolean };
export type HomeCardsPage = Omit<HomeScopeResponse, 'mode' | 'categoryId'> & {
  cards: HomeSwipeProduct[];
  nextCursor: string | null;
  exhausted: boolean;
  pendingActionId: string | null;
};

export type HomeProductsRequest = HomeSessionVersion & {
  snapshotVersion: string;
  categoryId: string | null;
} & ({ anchorProductId: string } | { cursor: string } | { restart: true });

export interface HomeListProduct {
  productId: string;
  name: string;
  imageUrl: string | null;
  price: number;
  discountPrice: number | null;
  discountRate: number | null;
  rating: number | null;
  reviewCount: number;
  soldOut: boolean;
}

export type HomeProductsPage = {
  snapshotVersion: string;
  anchorFallback: boolean;
  nextCursor: string | null;
  hasNext: boolean;
  items: HomeListProduct[];
};

export type HomeDailySummary = {
  date: string;
  viewedCount: number;
  cartAddedCount: number | null;
  currentCartCount: number | null;
};
export type HomeEndPreview = 'end' | 'end-empty' | 'end-null';

type HomeActionBase = {
  authorityRevision?: string;
  confirmedActionId?: string | null;
  pendingActionId?: string | null;
  refetchRequired?: boolean;
  exhausted?: boolean;
  invalidatedProductIds?: string[];
  unlock?: HomeUnlockProgress;
  snapshotVersion?: string;
  scopeGeneration?: string;
  accepted?: boolean;
  reasonLabel?: string;
  actionStatus?: 'STAGED_SAFETY';
  safetyActionId?: string;
  safetyApplied?: boolean;
  guideClaims?: HomeGuideClaim[];
};
export type HomeSwipeResponse = HomeActionBase & { pendingActionId: string | null };
export type HomeUndoResponse = HomeActionBase & {
  restoredCard: HomeSwipeProduct;
  pendingActionId: null;
};
export type HomeDislikeFeedbackResponse = HomeActionBase & { accepted: boolean };
export type HomeSafetyAdvanceResponse = HomeActionBase & {
  pendingActionId: string;
  scopeGeneration: string;
};

const FALLBACK_CATEGORIES: HomeCategory[] = [{ categoryId: null, name: '전체', order: 0 }];
const DIR = { like: 'RIGHT', dislike: 'LEFT', skip: 'UP' } as const;
const NOOP_META = { epoch: '0', authorityRevision: '0', snapshotVersion: '0', stagedSafety: null };
const HOME_SESSION_KEY = 'yorijori:home-session-meta';

type StoredHomeSessionMeta = {
  userId: string | null;
  sessionId: string;
  scopeGeneration: string;
  epoch: string;
  authorityRevision: string;
  snapshotVersion: string;
  stagedSafety: { safetyActionId: string } | null;
};

export const clearHomeSessionMeta = () => {
  try {
    sessionStorage.removeItem(HOME_SESSION_KEY);
  } catch {
    // 스토리지 접근 불가 환경은 무시
  }
};

export const readHomeSessionMeta = (): StoredHomeSessionMeta | null => {
  try {
    const raw = sessionStorage.getItem(HOME_SESSION_KEY);
    if (!raw) return null;
    const meta = JSON.parse(raw) as Partial<StoredHomeSessionMeta>;
    if (!meta?.sessionId || !meta.scopeGeneration) return null;
    const curUserId = useAuthStore.getState().userId;
    if (curUserId && meta.userId && meta.userId !== curUserId) {
      clearHomeSessionMeta();
      return null;
    }
    return {
      userId: meta.userId ?? null,
      sessionId: meta.sessionId,
      scopeGeneration: meta.scopeGeneration,
      epoch: meta.epoch ?? '0',
      authorityRevision: meta.authorityRevision ?? '0',
      snapshotVersion: meta.snapshotVersion ?? '0',
      stagedSafety: meta.stagedSafety ?? null,
    };
  } catch {
    return null;
  }
};

export const saveHomeSessionMeta = (
  meta: Pick<
    HomeScopeResponse,
    | 'sessionId'
    | 'scopeGeneration'
    | 'epoch'
    | 'authorityRevision'
    | 'snapshotVersion'
    | 'stagedSafety'
  > & { isMock?: boolean },
) => {
  if (meta.isMock || meta.sessionId === 'noop') return;
  try {
    const stored: StoredHomeSessionMeta = {
      userId: useAuthStore.getState().userId ?? readHomeSessionMeta()?.userId ?? null,
      sessionId: meta.sessionId,
      scopeGeneration: meta.scopeGeneration,
      epoch: meta.epoch,
      authorityRevision: meta.authorityRevision,
      snapshotVersion: meta.snapshotVersion,
      stagedSafety: meta.stagedSafety ?? null,
    };
    sessionStorage.setItem(HOME_SESSION_KEY, JSON.stringify(stored));
  } catch {
    // 스토리지 쓰기 실패는 무시
  }
};

useAuthStore.subscribe((state, prev) => {
  if (prev.userId && state.userId !== prev.userId) {
    clearHomeSessionMeta();
    return;
  }
  if (state.userId) {
    const saved = readHomeSessionMeta();
    if (saved?.userId && saved.userId !== state.userId) clearHomeSessionMeta();
  }
});

export const isHomeMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const loadMock = async () =>
  import.meta.env.DEV ? (await import('./homeSwipeMock')).mockHomeSwipe : null;

export const omitNullish = <T extends Record<string, unknown>>(obj: T): Partial<T> =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v != null)) as Partial<T>;

export const retryIdempotentCommand = async <T>(
  run: (commandId: string) => Promise<T>,
  commandId = generateIdempotencyKey(),
): Promise<T> => {
  for (let i = 0; ; i += 1) {
    try {
      return await run(commandId);
    } catch (error) {
      const e = toApiError(error);
      const ok =
        e.isNetworkError ||
        (e.status === 503 && e.code === 'SAVE_RESULT_UNKNOWN') ||
        (e.status === 409 && e.code === 'COMMAND_IN_PROGRESS');
      if (i >= 2 || !ok) throw error;
      await new Promise((r) => setTimeout(r, 150 * (i + 1)));
    }
  }
};

const cmd = <T>(m: 'post' | 'put', url: string, body: Record<string, unknown>, id?: string) =>
  retryIdempotentCommand((commandId) => api[m]<T>(url, omitNullish({ commandId, ...body })), id);
const ctx = ({ sessionId, scopeGeneration, epoch, expectedAuthorityRevision }: HomeCmd) => ({
  sessionId,
  scopeGeneration,
  epoch,
  expectedAuthorityRevision,
});
const swipePost = <T>(path: string, p: HomeCmd, extra: Record<string, unknown>) =>
  cmd<T>('post', `/v1/home/${path}`, { ...ctx(p), ...extra }, p.commandId);

export const mapHomeCardDto = ({
  productId: id,
  wished: isWished,
  imageUrls,
  discountPrice,
  ...d
}: HomeCardDto): HomeSwipeProduct => ({
  ...d,
  id,
  brand: d.brand ?? '',
  category: '',
  price: discountPrice ?? d.price,
  originalPrice: d.price,
  discountRate: d.discountRate ?? 0,
  images: imageUrls ?? [],
  ingredients: d.ingredients ?? [],
  isWished,
});

type RawScope = Omit<HomeScopeResponse, 'cards'> & { cards?: HomeCardDto[] };
type RawCards = Omit<HomeCardsPage, 'cards'> & { cards: HomeCardDto[] };
type RawUndo = Omit<HomeUndoResponse, 'restoredCard'> & { restoredCard: HomeCardDto };

// 3.8.8-b2 연결용 실API 어댑터 보존 (PREF-011~019, 026~028, 찜·장바구니)
export const homeSwipeApi = {
  changeScope: async (p: HomeScopeRequest): Promise<HomeSession> => {
    const { mode, view, anchorProductId, snapshotVersion, restart, takeover, commandId } = p;
    const base = { mode, categoryId: mode === 'PERSONAL' ? undefined : p.categoryId, view };
    const snap = anchorProductId ? snapshotVersion : undefined;
    const body = p.sessionId
      ? { ...ctx(p), ...base, anchorProductId, snapshotVersion: snap, restart, takeover }
      : base;
    const res = await cmd<RawScope>('put', '/v1/home/sessions/current/scope', body, commandId);
    const session: HomeSession = { ...res, cards: (res.cards ?? []).map(mapHomeCardDto), view };
    saveHomeSessionMeta(session);
    return session;
  },
  fetchCards: async ({
    sessionId,
    scopeGeneration,
    cursor,
    size,
  }: {
    sessionId: string;
    scopeGeneration: string;
    cursor?: string | null;
    size?: number;
  }): Promise<HomeCardsPage> => {
    const params = omitNullish({ sessionId, scopeGeneration, cursor, size });
    const res = await api.get<RawCards>('/v1/home/cards', { params });
    const page: HomeCardsPage = { ...res, cards: (res.cards ?? []).map(mapHomeCardDto) };
    saveHomeSessionMeta(page);
    return page;
  },
  fetchUnlockStatus: (): Promise<HomeUnlockStatus> => api.get('/v1/home/unlock-status'),
  markUnlockModalSeen: async ({ claimToken, commandId }: GuideReq) => {
    await cmd('put', '/v1/home/unlock-status/modal-seen', { claimToken }, commandId);
  },
  recordImpression: async (
    p: HomeSessionVersion & { cardToken: string; clientVisibleAt?: string; commandId?: string },
  ) => {
    const { sessionId, scopeGeneration, epoch, cardToken, commandId } = p;
    const clientVisibleAt = p.clientVisibleAt ?? new Date().toISOString();
    await cmd(
      'post',
      '/v1/home/impressions',
      { sessionId, scopeGeneration, epoch, cardToken, clientVisibleAt },
      commandId,
    );
  },
  advanceSafety: (
    p: HomeSwipeSessionContext & { safetyActionId: string; commandId?: string },
  ): Promise<HomeSafetyAdvanceResponse> =>
    swipePost('sessions/current/advance', p, { safetyActionId: p.safetyActionId }),
  recordGuide: async (p: GuideReq & { guideCode: HomeGuideCode; action: HomeGuideAction }) => {
    const url = `/v1/home/guides/${encodeURIComponent(p.guideCode)}`;
    await cmd('put', url, { claimToken: p.claimToken, action: p.action }, p.commandId);
  },
  submitSwipe: (
    p: ProductCmd & { direction: SwipeDirection; slotType?: HomeSlotType },
  ): Promise<HomeSwipeResponse> => {
    const { cardToken, productId, direction, slotType } = p;
    return swipePost('swipes', p, { cardToken, productId, direction: DIR[direction], slotType });
  },
  undoSwipe: async (
    p: HomeCmd & { pendingActionId: string; productId?: string; cardToken?: string },
  ): Promise<HomeUndoResponse> => {
    const { cardToken, pendingActionId } = p;
    const res = await swipePost<RawUndo>('swipes/undo', p, { cardToken, pendingActionId });
    return { ...res, restoredCard: mapHomeCardDto(res.restoredCard) };
  },
  submitDislikeFeedback: (
    p: ProductCmd & { reason: DislikeReason; semanticIds?: string[] },
  ): Promise<HomeDislikeFeedbackResponse> => {
    const { cardToken, productId, reason } = p;
    const semanticIds =
      reason === 'CANNOT_EAT' && p.semanticIds?.length ? [...new Set(p.semanticIds)] : undefined;
    return swipePost('dislike-feedbacks', p, { cardToken, productId, reason, semanticIds });
  },
  fetchProducts: (p: HomeProductsRequest): Promise<HomeProductsPage> =>
    api.get('/v1/home/products', { params: omitNullish(p) }),
  fetchDailySummary: (): Promise<HomeDailySummary> => api.get('/v1/home/daily-summary'),
  toggleWishlist: async (id: string, next: boolean, epoch?: string) => {
    if (next) {
      const ep = epoch ?? (await getWishStatus(id)).epoch;
      return toggleWish(id, { epoch: ep, wished: false, wishTag: null });
    }
    const status = await getWishStatus(id);
    if (!status.wished) return status;
    if (!status.wishTag) throw new ApiError('WISH_CONFLICT', '찜 상태를 다시 확인하고 있어요', 409);
    return toggleWish(id, status);
  },
  addToCart: (id: string, skuId?: string): Promise<{ cartCount?: number }> =>
    addCartItem({ productId: id, ...(skuId ? { skuId } : {}), quantity: 1 }),
};

const recoverStagedSafetyScope = async (p: HomeScopeRequest): Promise<HomeSession | null> => {
  const saved =
    p.sessionId && p.scopeGeneration
      ? { sessionId: p.sessionId, scopeGeneration: p.scopeGeneration }
      : readHomeSessionMeta();
  if (!saved) return null;
  const page = await homeSwipeApi.fetchCards({
    sessionId: saved.sessionId,
    scopeGeneration: saved.scopeGeneration,
    cursor: null,
  });
  const sid = page.stagedSafety?.safetyActionId;
  if (sid) {
    const toExhausted = (src: HomeCardsPage): HomeSession => {
      const done: HomeSession = {
        ...src,
        mode: p.mode,
        categoryId: p.categoryId,
        view: p.view,
        cards: [],
        nextCursor: null,
        exhausted: true,
        stagedSafety: null,
      };
      saveHomeSessionMeta(done);
      return done;
    };
    const runAdv = (src: HomeCardsPage) =>
      homeSwipeApi.advanceSafety({
        sessionId: src.sessionId,
        scopeGeneration: src.scopeGeneration,
        epoch: src.epoch,
        expectedAuthorityRevision: src.authorityRevision,
        safetyActionId: sid,
      });
    let exhausted: HomeSession | null = null;
    const adv = await runAdv(page).catch(async (err) => {
      const code = toApiError(err).code;
      if (code === 'NO_NEXT_CARD') return ((exhausted = toExhausted(page)), null);
      if (code !== 'CARDS_NOT_READY') throw err;
      const page2 = await homeSwipeApi.fetchCards({
        sessionId: page.sessionId,
        scopeGeneration: page.scopeGeneration,
        cursor: null,
      });
      if (page2.exhausted) return ((exhausted = toExhausted(page2)), null);
      return runAdv(page2).catch((err2) => {
        if (toApiError(err2).code === 'NO_NEXT_CARD')
          return ((exhausted = toExhausted(page2)), null);
        throw err2;
      });
    });
    if (exhausted) return exhausted;
    if (adv) {
      saveHomeSessionMeta({
        ...page,
        ...adv,
        authorityRevision: adv.authorityRevision ?? page.authorityRevision,
        stagedSafety: null,
      });
    }
  }
  return homeSwipeApi.changeScope({
    commandId: generateIdempotencyKey(),
    mode: p.mode,
    categoryId: p.categoryId,
    view: p.view,
    restart: p.restart,
    takeover: p.takeover,
  });
};

export const changeHomeScope = async (p: HomeScopeRequest): Promise<HomeSession> => {
  if (!isHomeMock()) {
    return homeSwipeApi.changeScope(p).catch(async (err) => {
      if (toApiError(err).code !== 'SAFETY_ADVANCE_REQUIRED') throw err;
      const recovered = await recoverStagedSafetyScope(p);
      if (recovered) return recovered;
      throw err;
    });
  }
  const res: HomeScopeResponse = (await (await loadMock())?.changeScope(p)) ?? {
    sessionId: 'noop',
    scopeGeneration: '0',
    epoch: '0',
    authorityRevision: '0',
    snapshotVersion: '0',
    stagedSafety: null,
    mode: p.mode,
    categoryId: p.categoryId,
  };
  // 서버 응답에는 view가 없어 요청한 값을 함께 보관
  return { ...res, view: p.view, isMock: true };
};

const qk = queryKeys.home;
export const homeSwipeQueries = {
  categories: (mock?: boolean) => {
    const useMock = mock ?? isHomeMock();
    return queryOptions({
      queryKey: useMock
        ? ([...queryKeys.home.categories(), 'mock'] as const)
        : queryKeys.home.categories(),
      queryFn: async (): Promise<HomeCategory[]> => {
        if (useMock) return (await loadMock())?.fetchCategories() ?? FALLBACK_CATEGORIES;
        const response = await api.get<{ items?: HomeCategory[] }>('/v1/home/categories');
        return response?.items?.length ? response.items : FALLBACK_CATEGORIES;
      },
      staleTime: Infinity,
    });
  },
  session: (scope: HomeScope) =>
    queryOptions({
      queryKey: queryKeys.home.session(),
      queryFn: () => changeHomeScope({ commandId: generateIdempotencyKey(), ...scope }),
      staleTime: Infinity,
      retry: false,
    }),
  cards: (sessionId: string, scopeGeneration: string, size?: number) =>
    infiniteQueryOptions({
      queryKey: qk.cards(sessionId, scopeGeneration),
      initialPageParam: null as string | null,
      queryFn: ({ pageParam: cursor }) =>
        fetchHomeCards({ sessionId, scopeGeneration, cursor, size }),
      getNextPageParam: (p) => (!p.exhausted && p.nextCursor ? p.nextCursor : undefined),
      staleTime: 60_000,
    }),
  unlockStatus: () =>
    queryOptions({ queryKey: qk.unlockStatus(), queryFn: fetchHomeUnlockStatus, staleTime: 0 }),
  wishCount: () =>
    queryOptions({ queryKey: qk.wishCount(), queryFn: getWishAllCount, staleTime: 0 }),
  products: (session: HomeSession, anchorProductId: string | null) => {
    const { sessionId, scopeGeneration, epoch, snapshotVersion, categoryId } = session;
    const base = { sessionId, scopeGeneration, epoch, snapshotVersion, categoryId };
    return infiniteQueryOptions({
      queryKey: queryKeys.home.products({ ...base, anchorProductId }),
      initialPageParam: null as string | null,
      queryFn: async ({ pageParam: cursor }): Promise<HomeProductsPage> => {
        const paging = cursor
          ? { cursor }
          : anchorProductId
            ? { anchorProductId }
            : { restart: true as const };
        if (!isHomeMock()) return homeSwipeApi.fetchProducts({ ...base, ...paging });
        return (
          (await loadMock())?.fetchProducts({ ...base, ...paging }) ?? {
            snapshotVersion,
            anchorFallback: false,
            nextCursor: null,
            hasNext: false,
            items: [],
          }
        );
      },
      getNextPageParam: (p) => (p.hasNext ? p.nextCursor : undefined),
      // 카드에서 바뀐 제외 재료가 바로 반영되도록 목록은 들어올 때마다 새로 받음
      gcTime: 0,
    });
  },
  summary: (preview?: HomeEndPreview) =>
    queryOptions({
      queryKey: queryKeys.home.summary(preview),
      queryFn: async (): Promise<HomeDailySummary> => {
        if (!isHomeMock() && !preview) return homeSwipeApi.fetchDailySummary();
        return (
          (await loadMock())?.fetchDailySummary(preview) ?? {
            date: '',
            viewedCount: 0,
            cartAddedCount: null,
            currentCartCount: null,
          }
        );
      },
      staleTime: 0,
      gcTime: 0,
    }),
  feed: (params: Omit<HomeFeedParams, 'cursor'>) =>
    infiniteQueryOptions({
      queryKey: queryKeys.products.list(params),
      initialPageParam: null as string | null,
      queryFn: async ({ pageParam }): Promise<HomeFeedPage> =>
        (await loadMock())?.fetchCards({ ...params, cursor: pageParam }) ?? {
          items: [],
          wishlistCount: 0,
          nextCursor: null,
          exhausted: true,
        },
      getNextPageParam: (p) => (p.exhausted ? undefined : p.nextCursor),
      staleTime: 60_000,
    }),
};

export const fetchHomeCards = async (p: {
  sessionId: string;
  scopeGeneration: string;
  cursor?: string | null;
  size?: number;
}): Promise<HomeCardsPage> => {
  const { sessionId, scopeGeneration, cursor } = p;
  if (!isHomeMock()) return homeSwipeApi.fetchCards(p);
  const f = await (
    await loadMock()
  )?.fetchCards({ feed: 'popular', categoryId: null, anchorProductId: null, cursor });
  const tail = { nextCursor: f?.nextCursor ?? null, exhausted: f?.exhausted ?? true };
  return {
    sessionId,
    scopeGeneration,
    ...NOOP_META,
    pendingActionId: null,
    ...tail,
    cards: f?.items ?? [],
  };
};
export const fetchHomeUnlockStatus = async (): Promise<HomeUnlockStatus> =>
  isHomeMock()
    ? { likeCount: 0, target: 10, status: 'LOCKED', firstUnlockModalPending: false }
    : homeSwipeApi.fetchUnlockStatus();
export const markUnlockModalSeen = async (p: GuideReq) => {
  if (!isHomeMock()) await homeSwipeApi.markUnlockModalSeen(p);
};
export const recordHomeImpression = async (
  p: HomeSessionVersion & { cardToken: string; clientVisibleAt?: string; commandId?: string },
) => {
  if (!isHomeMock()) await homeSwipeApi.recordImpression(p);
};
export const advanceHomeSafety = async (
  p: HomeSwipeSessionContext & { safetyActionId: string; commandId?: string },
): Promise<HomeSafetyAdvanceResponse> =>
  isHomeMock()
    ? {
        authorityRevision: p.expectedAuthorityRevision,
        pendingActionId: p.safetyActionId,
        refetchRequired: true,
        scopeGeneration: p.scopeGeneration,
      }
    : homeSwipeApi.advanceSafety(p);
export const recordHomeGuide = async (
  p: GuideReq & { guideCode: HomeGuideCode; action: HomeGuideAction },
) => {
  if (!isHomeMock()) await homeSwipeApi.recordGuide(p);
};
export const submitHomeSwipe = async (
  p: ProductCmd & { direction: SwipeDirection; slotType?: HomeSlotType },
): Promise<HomeSwipeResponse> =>
  isHomeMock()
    ? ((await loadMock())?.submitSwipe(p) ?? { pendingActionId: `noop-${p.productId}` })
    : homeSwipeApi.submitSwipe(p);
export const submitHomeDislikeFeedback = async (
  p: ProductCmd & { reason: DislikeReason; semanticIds?: string[] },
): Promise<HomeDislikeFeedbackResponse> =>
  isHomeMock()
    ? ((await loadMock())?.submitDislikeFeedback(p) ?? { accepted: true })
    : homeSwipeApi.submitDislikeFeedback(p);
export const undoHomeSwipe = async (
  p: HomeCmd & { pendingActionId: string; productId?: string; cardToken?: string },
): Promise<HomeUndoResponse | void> => {
  if (!isHomeMock()) return homeSwipeApi.undoSwipe(p);
  const { pendingActionId, productId = '' } = p;
  return void (await (await loadMock())?.undoSwipe({ pendingActionId, productId }));
};
export const toggleHomeWishlist = async (id: string, next: boolean, epoch?: string) => {
  if (!isHomeMock()) return homeSwipeApi.toggleWishlist(id, next, epoch);
  return void (await (await loadMock())?.toggleWishlist(id, next));
};
export const addHomeProductToCart = async (
  id: string,
  skuId?: string,
): Promise<{ cartCount?: number }> =>
  isHomeMock()
    ? ((await loadMock())?.addToCart(id, skuId) ?? {})
    : homeSwipeApi.addToCart(id, skuId);
