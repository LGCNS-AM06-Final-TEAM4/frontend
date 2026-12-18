import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  feed: SwipeFeed;
  category: string;
  likeCount: number;
  tasteUnlocked: boolean;
  skipStreak: number;
  seenCount: number;
  lastSwipe: SwipeRecord | null;
  coachmarkSeen: { swipe: boolean; taste: boolean };
  setFeed: (feed: SwipeFeed) => void;
  setCategory: (category: string) => void;
  swipe: (record: SwipeRecord) => { unlockedNow: boolean; showSkipNotice: boolean };
  setDislikeReason: (reason: DislikeReason, ingredients?: string[]) => void;
  undo: () => SwipeRecord | null;
  markCoachmarkSeen: (key: keyof SwipeState['coachmarkSeen']) => void;
  resetSession: () => void;
}

export const useSwipeStore = create<SwipeState>()(
  persist(
    (set, get) => ({
      feed: 'popular',
      category: '전체',
      likeCount: 0,
      tasteUnlocked: false,
      skipStreak: 0,
      seenCount: 0,
      lastSwipe: null,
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
        const { lastSwipe, likeCount, seenCount, tasteUnlocked } = get();
        if (!lastSwipe) return null;
        set({
          lastSwipe: null,
          likeCount: lastSwipe.direction === 'like' && !tasteUnlocked ? likeCount - 1 : likeCount,
          seenCount: Math.max(seenCount - 1, 0),
        });
        return lastSwipe;
      },
      markCoachmarkSeen: (key) =>
        set((state) => ({ coachmarkSeen: { ...state.coachmarkSeen, [key]: true } })),
      resetSession: () => set({ skipStreak: 0, seenCount: 0, lastSwipe: null }),
    }),
    {
      name: 'swipe',
      partialize: (state) => ({
        likeCount: state.likeCount,
        tasteUnlocked: state.tasteUnlocked,
        coachmarkSeen: state.coachmarkSeen,
      }),
    },
  ),
);
