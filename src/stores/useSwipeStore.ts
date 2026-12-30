import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/useAuthStore';

export type SwipeFeed = 'popular' | 'taste';
export type SwipeDirection = 'like' | 'dislike' | 'skip';
export type DislikeReason = 'TOO_EXPENSIVE' | 'JUST_DISLIKE' | 'CANNOT_EAT';

export interface SwipeRecord {
  productId: string;
  direction: SwipeDirection;
  feed?: SwipeFeed;
  seq?: number;
  reason?: DislikeReason;
  semanticIds?: string[];
}

export const TASTE_UNLOCK_COUNT = 10;
export const SKIP_NOTICE_COUNT = 10;

interface SwipeState {
  ownerUserId: string | null;
  feed: SwipeFeed;
  categoryId: string | null;
  likeCount: number;
  tasteUnlocked: boolean;
  skipStreak: number;
  seenCount: number;
  lastSwipe: SwipeRecord | null;
  // 되돌리기용, 마지막 스와이프 직전 상태
  beforeLastSwipe: {
    likeCount: number;
    skipStreak: number;
    tasteUnlocked: boolean;
    deferred?: boolean;
  } | null;
  dismissedIdsByFeed: Record<SwipeFeed, string[]>;
  dislikedReasonsByProduct: Record<string, SwipeRecord>;
  excludedSemanticIds: string[];
  // 탐색 종료 화면에 보여줄, 이번 세션에 홈에서 담은 상품
  cartItems: { productId: string; imageUrl: string | null }[];
  coachmarkSeen: { swipe: boolean; taste: boolean };
  setFeed: (feed: SwipeFeed) => void;
  setCategory: (categoryId: string | null) => void;
  addCartItem: (productId: string, imageUrl: string | null) => void;
  syncUnlock: (likeCount: number, tasteUnlocked: boolean) => void;
  swipe: (
    record: SwipeRecord,
    deferUnlock?: boolean,
  ) => { unlockedNow: boolean; showSkipNotice: boolean };
  undo: () => SwipeRecord | null;
  revertFailedSwipe: (
    feed: SwipeFeed,
    productId: string,
    direction: SwipeDirection,
    unlockedNow: boolean,
    ownerUserId: string | null,
    seq?: number,
    prevSkip?: number,
    keepUnlock?: boolean,
  ) => boolean;
  dismissCard: (feed: SwipeFeed, productId: string) => void;
  restoreCard: (feed: SwipeFeed, productId: string) => void;
  clearDismissed: (feed: SwipeFeed) => void;
  markCoachmarkSeen: (key: keyof SwipeState['coachmarkSeen']) => void;
  syncAccount: (userId: string | null) => void;
  resetSession: () => void;
  resetTaste: () => void;
}

const EMPTY_DISMISSED: Record<SwipeFeed, string[]> = { popular: [], taste: [] };
const EMPTY_DISLIKES = { dislikedReasonsByProduct: {}, excludedSemanticIds: [] };

// 제외 재료를 남은 기록에서 다시 모아, 한 건을 취소해도 다른 싫어요가 고른 재료는 유지
const toDislikes = (records: SwipeRecord[]) => {
  const map = Object.fromEntries(records.map((r) => [r.productId, r]));
  const excludedSemanticIds = [...new Set(Object.values(map).flatMap((r) => r.semanticIds ?? []))];
  return { dislikedReasonsByProduct: map, excludedSemanticIds };
};

export const useSwipeStore = create<SwipeState>()(
  persist(
    (set, get) => ({
      ownerUserId: null,
      feed: 'popular',
      categoryId: null,
      likeCount: 0,
      tasteUnlocked: false,
      skipStreak: 0,
      seenCount: 0,
      lastSwipe: null,
      beforeLastSwipe: null,
      dismissedIdsByFeed: EMPTY_DISMISSED,
      ...EMPTY_DISLIKES,
      cartItems: [],
      coachmarkSeen: { swipe: false, taste: false },
      setFeed: (feed) => set({ feed }),
      setCategory: (categoryId) => set({ categoryId }),
      addCartItem: (productId, imageUrl) =>
        set((s) => ({
          cartItems: [
            { productId, imageUrl },
            ...s.cartItems.filter((i) => i.productId !== productId),
          ],
        })),
      syncUnlock: (likeCount, tasteUnlocked) =>
        set((s) =>
          s.likeCount === likeCount && s.tasteUnlocked === tasteUnlocked
            ? s
            : {
                likeCount,
                tasteUnlocked,
                ...(!tasteUnlocked && s.feed === 'taste' ? { feed: 'popular' } : {}),
              },
        ),
      swipe: (record, deferUnlock) => {
        const state = get();
        const likeCount = deferUnlock
          ? state.likeCount
          : state.likeCount + (record.direction === 'like' ? 1 : 0);
        const unlockedNow = !deferUnlock && !state.tasteUnlocked && likeCount >= TASTE_UNLOCK_COUNT;
        const skipStreak = record.direction === 'skip' ? state.skipStreak + 1 : 0;
        set({
          likeCount,
          tasteUnlocked: state.tasteUnlocked || unlockedNow,
          skipStreak: skipStreak >= SKIP_NOTICE_COUNT ? 0 : skipStreak,
          seenCount: state.seenCount + 1,
          // 싫어요 시트 제출은 되돌릴 수 없고 직전 제스처도 확정됨
          lastSwipe: record.reason ? null : record,
          beforeLastSwipe: record.reason
            ? null
            : {
                likeCount: state.likeCount,
                skipStreak: state.skipStreak,
                tasteUnlocked: state.tasteUnlocked,
                ...(deferUnlock ? { deferred: true } : {}),
              },
          ...(record.reason &&
            toDislikes([...Object.values(state.dislikedReasonsByProduct), record])),
        });
        return { unlockedNow, showSkipNotice: skipStreak >= SKIP_NOTICE_COUNT };
      },
      undo: () => {
        const { lastSwipe, beforeLastSwipe, seenCount, likeCount } = get();
        if (!lastSwipe || !beforeLastSwipe) return null;
        // 내 취향 열림은 이미 안내했으므로 사용자 되돌리기에서는 유지
        set({
          lastSwipe: null,
          beforeLastSwipe: null,
          likeCount: beforeLastSwipe.deferred ? likeCount : beforeLastSwipe.likeCount,
          skipStreak: beforeLastSwipe.skipStreak,
          seenCount: Math.max(seenCount - 1, 0),
        });
        return lastSwipe;
      },
      revertFailedSwipe: (
        feed,
        productId,
        direction,
        unlockedNow,
        ownerUserId,
        seq,
        prevSkip,
        keepUnlock,
      ) => {
        const s = get();
        if (s.ownerUserId !== ownerUserId) return false;
        const restored = {
          ...s.dismissedIdsByFeed,
          [feed]: s.dismissedIdsByFeed[feed].filter((v) => v !== productId),
        };
        const isLast =
          s.lastSwipe?.productId === productId &&
          (seq !== undefined ? s.lastSwipe.seq === seq : s.lastSwipe.feed === feed);
        const preserve = Boolean(keepUnlock || (isLast && s.beforeLastSwipe?.deferred));
        if (isLast && s.beforeLastSwipe) {
          set({
            lastSwipe: null,
            beforeLastSwipe: null,
            likeCount: preserve ? s.likeCount : s.beforeLastSwipe.likeCount,
            skipStreak: s.beforeLastSwipe.skipStreak,
            tasteUnlocked: preserve ? s.tasteUnlocked : s.beforeLastSwipe.tasteUnlocked,
            seenCount: Math.max(s.seenCount - 1, 0),
            dismissedIdsByFeed: restored,
          });
          return true;
        }
        const delta = !preserve && direction === 'like' ? 1 : 0;
        const likeCount = Math.max(s.likeCount - delta, 0);
        const tasteUnlocked =
          !preserve && unlockedNow && likeCount < TASTE_UNLOCK_COUNT ? false : s.tasteUnlocked;
        const prevLike = s.beforeLastSwipe ? Math.max(s.beforeLastSwipe.likeCount - delta, 0) : 0;
        set({
          likeCount,
          tasteUnlocked,
          skipStreak: prevSkip ?? s.skipStreak,
          seenCount: Math.max(s.seenCount - 1, 0),
          beforeLastSwipe: s.beforeLastSwipe
            ? {
                ...s.beforeLastSwipe,
                likeCount: preserve ? s.beforeLastSwipe.likeCount : prevLike,
                tasteUnlocked:
                  !preserve && unlockedNow && prevLike < TASTE_UNLOCK_COUNT
                    ? false
                    : s.beforeLastSwipe.tasteUnlocked,
              }
            : null,
          dismissedIdsByFeed: restored,
          ...toDislikes(
            Object.values(s.dislikedReasonsByProduct).filter(
              (r) => r.productId !== productId || r.seq !== seq,
            ),
          ),
        });
        return true;
      },
      dismissCard: (f, id) =>
        set((s) =>
          s.dismissedIdsByFeed[f].includes(id)
            ? s
            : {
                dismissedIdsByFeed: {
                  ...s.dismissedIdsByFeed,
                  [f]: [...s.dismissedIdsByFeed[f], id],
                },
              },
        ),
      restoreCard: (f, id) =>
        set((s) => ({
          dismissedIdsByFeed: {
            ...s.dismissedIdsByFeed,
            [f]: s.dismissedIdsByFeed[f].filter((v) => v !== id),
          },
        })),
      clearDismissed: (f) =>
        set((s) => ({ dismissedIdsByFeed: { ...s.dismissedIdsByFeed, [f]: [] } })),
      markCoachmarkSeen: (key) =>
        set((state) => ({ coachmarkSeen: { ...state.coachmarkSeen, [key]: true } })),
      syncAccount: (userId) =>
        set((s) =>
          s.ownerUserId === userId
            ? s
            : s.ownerUserId === null && userId !== null
              ? { ownerUserId: userId }
              : {
                  ownerUserId: userId,
                  feed: 'popular',
                  categoryId: null,
                  cartItems: [],
                  likeCount: 0,
                  tasteUnlocked: false,
                  skipStreak: 0,
                  seenCount: 0,
                  lastSwipe: null,
                  beforeLastSwipe: null,
                  dismissedIdsByFeed: EMPTY_DISMISSED,
                  ...EMPTY_DISLIKES,
                  coachmarkSeen: { swipe: false, taste: false },
                },
        ),
      resetSession: () =>
        set({
          skipStreak: 0,
          seenCount: 0,
          lastSwipe: null,
          beforeLastSwipe: null,
          dismissedIdsByFeed: EMPTY_DISMISSED,
          ...EMPTY_DISLIKES,
          cartItems: [],
        }),
      resetTaste: () =>
        set({
          feed: 'popular',
          categoryId: null,
          likeCount: 0,
          tasteUnlocked: false,
          skipStreak: 0,
          seenCount: 0,
          lastSwipe: null,
          beforeLastSwipe: null,
          dismissedIdsByFeed: EMPTY_DISMISSED,
          ...EMPTY_DISLIKES,
        }),
    }),
    {
      name: 'swipe',
      partialize: (state) => ({
        ownerUserId: state.ownerUserId,
        likeCount: state.likeCount,
        tasteUnlocked: state.tasteUnlocked,
        coachmarkSeen: state.coachmarkSeen,
      }),
    },
  ),
);

useAuthStore.subscribe((s, prev) => {
  if (s.userId !== prev.userId) useSwipeStore.getState().syncAccount(s.userId);
});
