import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/useAuthStore';

export type SwipeFeed = 'popular' | 'taste';
export type SwipeDirection = 'like' | 'dislike' | 'skip';
export type DislikeReason = 'EXPENSIVE' | 'CANNOT_EAT' | 'JUST_NOT';

export interface SwipeRecord {
  productId: string;
  direction: SwipeDirection;
  feed?: SwipeFeed;
  seq?: number;
  reason?: DislikeReason;
  ingredients?: string[];
}

export const TASTE_UNLOCK_COUNT = 10;
export const SKIP_NOTICE_COUNT = 10;

interface SwipeState {
  ownerUserId: string | null;
  feed: SwipeFeed;
  category: string;
  likeCount: number;
  tasteUnlocked: boolean;
  skipStreak: number;
  seenCount: number;
  lastSwipe: SwipeRecord | null;
  // 되돌리기용, 마지막 스와이프 직전 상태
  beforeLastSwipe: { likeCount: number; skipStreak: number; tasteUnlocked: boolean } | null;
  dismissedIdsByFeed: Record<SwipeFeed, string[]>;
  coachmarkSeen: { swipe: boolean; taste: boolean };
  setFeed: (feed: SwipeFeed) => void;
  setCategory: (category: string) => void;
  swipe: (record: SwipeRecord) => { unlockedNow: boolean; showSkipNotice: boolean };
  setDislikeReason: (reason: DislikeReason, ingredients?: string[]) => void;
  undo: () => SwipeRecord | null;
  revertFailedSwipe: (
    feed: SwipeFeed,
    productId: string,
    direction: SwipeDirection,
    unlockedNow: boolean,
    ownerUserId: string | null,
    seq?: number,
  ) => boolean;
  dismissCard: (feed: SwipeFeed, productId: string) => void;
  restoreCard: (feed: SwipeFeed, productId: string) => void;
  clearDismissed: (feed: SwipeFeed) => void;
  markCoachmarkSeen: (key: keyof SwipeState['coachmarkSeen']) => void;
  syncAccount: (userId: string | null) => void;
  resetSession: () => void;
}

const EMPTY_DISMISSED: Record<SwipeFeed, string[]> = { popular: [], taste: [] };

export const useSwipeStore = create<SwipeState>()(
  persist(
    (set, get) => ({
      ownerUserId: null,
      feed: 'popular',
      category: '전체',
      likeCount: 0,
      tasteUnlocked: false,
      skipStreak: 0,
      seenCount: 0,
      lastSwipe: null,
      beforeLastSwipe: null,
      dismissedIdsByFeed: EMPTY_DISMISSED,
      coachmarkSeen: { swipe: false, taste: false },
      setFeed: (feed) => set({ feed }),
      setCategory: (category) => set({ category }),
      swipe: (record) => {
        const state = get();
        const likeCount = state.likeCount + (record.direction === 'like' ? 1 : 0);
        const unlockedNow = !state.tasteUnlocked && likeCount >= TASTE_UNLOCK_COUNT;
        const skipStreak = record.direction === 'skip' ? state.skipStreak + 1 : 0;
        set({
          likeCount,
          tasteUnlocked: state.tasteUnlocked || unlockedNow,
          skipStreak: skipStreak >= SKIP_NOTICE_COUNT ? 0 : skipStreak,
          seenCount: state.seenCount + 1,
          lastSwipe: record,
          beforeLastSwipe: {
            likeCount: state.likeCount,
            skipStreak: state.skipStreak,
            tasteUnlocked: state.tasteUnlocked,
          },
        });
        return { unlockedNow, showSkipNotice: skipStreak >= SKIP_NOTICE_COUNT };
      },
      setDislikeReason: (reason, ingredients) =>
        set((state) =>
          state.lastSwipe?.direction === 'dislike'
            ? { lastSwipe: { ...state.lastSwipe, reason, ingredients } }
            : state,
        ),
      undo: () => {
        const { lastSwipe, beforeLastSwipe, seenCount } = get();
        if (!lastSwipe || !beforeLastSwipe) return null;
        // 내 취향 열림은 이미 안내했으므로 사용자 되돌리기에서는 유지
        set({
          lastSwipe: null,
          beforeLastSwipe: null,
          likeCount: beforeLastSwipe.likeCount,
          skipStreak: beforeLastSwipe.skipStreak,
          seenCount: Math.max(seenCount - 1, 0),
        });
        return lastSwipe;
      },
      revertFailedSwipe: (feed, productId, direction, unlockedNow, ownerUserId, seq) => {
        const s = get();
        if (s.ownerUserId !== ownerUserId) return false;
        const restored = {
          ...s.dismissedIdsByFeed,
          [feed]: s.dismissedIdsByFeed[feed].filter((v) => v !== productId),
        };
        const isLast =
          s.lastSwipe?.productId === productId &&
          (seq !== undefined ? s.lastSwipe.seq === seq : s.lastSwipe.feed === feed);
        if (isLast && s.beforeLastSwipe) {
          set({
            lastSwipe: null,
            beforeLastSwipe: null,
            likeCount: s.beforeLastSwipe.likeCount,
            skipStreak: s.beforeLastSwipe.skipStreak,
            tasteUnlocked: s.beforeLastSwipe.tasteUnlocked,
            seenCount: Math.max(s.seenCount - 1, 0),
            dismissedIdsByFeed: restored,
          });
          return true;
        }
        const delta = direction === 'like' ? 1 : 0;
        const likeCount = Math.max(s.likeCount - delta, 0);
        const tasteUnlocked =
          unlockedNow && likeCount < TASTE_UNLOCK_COUNT ? false : s.tasteUnlocked;
        const prevLike = s.beforeLastSwipe ? Math.max(s.beforeLastSwipe.likeCount - delta, 0) : 0;
        set({
          likeCount,
          tasteUnlocked,
          seenCount: Math.max(s.seenCount - 1, 0),
          beforeLastSwipe: s.beforeLastSwipe
            ? {
                ...s.beforeLastSwipe,
                likeCount: prevLike,
                tasteUnlocked:
                  unlockedNow && prevLike < TASTE_UNLOCK_COUNT
                    ? false
                    : s.beforeLastSwipe.tasteUnlocked,
              }
            : null,
          dismissedIdsByFeed: restored,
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
                  category: '전체',
                  likeCount: 0,
                  tasteUnlocked: false,
                  skipStreak: 0,
                  seenCount: 0,
                  lastSwipe: null,
                  beforeLastSwipe: null,
                  dismissedIdsByFeed: EMPTY_DISMISSED,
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
