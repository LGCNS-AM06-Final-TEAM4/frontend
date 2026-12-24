import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/useAuthStore';

export type SwipeFeed = 'popular' | 'taste';
export type SwipeDirection = 'like' | 'dislike' | 'skip';
export type DislikeReason = 'EXPENSIVE' | 'CANNOT_EAT' | 'JUST_NOT';

export interface SwipeRecord {
  productId: string;
  direction: SwipeDirection;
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
  // 되돌리기용, 마지막 스와이프 직전 카운트
  beforeLastSwipe: { likeCount: number; skipStreak: number } | null;
  // 홈 이탈 후 재진입 시 피드별 진행 위치 유지(세션 메모리 전용)
  dismissedIdsByFeed: Record<SwipeFeed, string[]>;
  coachmarkSeen: { swipe: boolean; taste: boolean };
  setFeed: (feed: SwipeFeed) => void;
  setCategory: (category: string) => void;
  swipe: (record: SwipeRecord) => { unlockedNow: boolean; showSkipNotice: boolean };
  setDislikeReason: (reason: DislikeReason, ingredients?: string[]) => void;
  undo: () => SwipeRecord | null;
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
          beforeLastSwipe: { likeCount: state.likeCount, skipStreak: state.skipStreak },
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
        // 내 취향 열림은 이미 안내했으므로 되돌려도 유지
        set({
          lastSwipe: null,
          beforeLastSwipe: null,
          ...beforeLastSwipe,
          seenCount: Math.max(seenCount - 1, 0),
        });
        return lastSwipe;
      },
      dismissCard: (feed, productId) =>
        set((state) => {
          const list = state.dismissedIdsByFeed[feed];
          if (list.includes(productId)) return state;
          return {
            dismissedIdsByFeed: {
              ...state.dismissedIdsByFeed,
              [feed]: [...list, productId],
            },
          };
        }),
      restoreCard: (feed, productId) =>
        set((state) => ({
          dismissedIdsByFeed: {
            ...state.dismissedIdsByFeed,
            [feed]: state.dismissedIdsByFeed[feed].filter((id) => id !== productId),
          },
        })),
      clearDismissed: (feed) =>
        set((state) => ({
          dismissedIdsByFeed: {
            ...state.dismissedIdsByFeed,
            [feed]: [],
          },
        })),
      markCoachmarkSeen: (key) =>
        set((state) => ({ coachmarkSeen: { ...state.coachmarkSeen, [key]: true } })),
      syncAccount: (userId) =>
        set((state) => {
          if (state.ownerUserId === userId) return state;
          // 최초 로그인 시 익명 상태에서 계정 소유권만 연결하고, 계정 전환·로그아웃 시에는 전체 초기화
          if (state.ownerUserId === null && userId !== null) {
            return { ownerUserId: userId };
          }
          return {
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
          };
        }),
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

useAuthStore.subscribe((state, prev) => {
  if (state.userId !== prev.userId) {
    useSwipeStore.getState().syncAccount(state.userId);
  }
});
