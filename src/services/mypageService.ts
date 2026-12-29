import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import {
  MOCK_DUPLICATED_NICKNAME,
  MYPAGE_COPY,
  MYPAGE_ERROR_CODES,
  MYPAGE_MOCK_SCENARIO,
  NICKNAME_PATTERN,
} from '@/constants/mypage';
import { HOUSEHOLD_SIZES } from '@/constants/onboarding';
import { api, ApiError } from '@/lib';
import { getMyCombos } from '@/services/comboDetailService';

export interface MyProfile {
  userId: string;
  nickname: string;
  profileImageUrl: string | null;
  provider: string;
}
export type UpdatedProfile = Omit<MyProfile, 'provider'>;
export interface NicknameAvailability {
  nickname: string;
  available: boolean;
  reason: 'INVALID_FORMAT' | 'DUPLICATED' | null;
}
export interface UpdateMyProfilePayload {
  nickname?: string;
  profileImage?: File;
}
export interface MyCombosPreview {
  totalCount: number;
  items: { id: string; title: string; imageUrl: string | null }[];
}
export interface RecentOrderPreview {
  orderId: string;
  orderedAt: string;
  paidAmount: number;
}
export interface FormattedOrderSummary {
  date: string | null;
  amount: string;
}
export interface MyWishesPreview {
  allCount: number;
  items: { productId: string; name: string; imageUrl: string | null }[];
}
export interface MyTastePreview {
  householdSize: string | null;
  allergyCount: number;
  cannotEatCount: number;
}
export interface MyPantryPreview {
  totalCount: number;
  names: string[];
}

const HOUSEHOLD_LABEL_MAP: Record<string, string> = Object.fromEntries(
  HOUSEHOLD_SIZES.map((item) => [item.value, item.label]),
);
const KST_MONTH_DAY = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: '2-digit',
  day: '2-digit',
});

let mockProfile: MyProfile = {
  userId: 'mock-user-1',
  nickname: '민서',
  profileImageUrl: null,
  provider: 'GOOGLE',
};
let mockAvatarObjectUrl: string | null = null;

const MOCK_DATA = {
  order: {
    orderId: 'mock-ord-1',
    orderedAt: '2026-12-01T05:20:00Z',
    paidAmount: 52400,
  } satisfies RecentOrderPreview,
  wishes: {
    allCount: 12,
    items: [
      { productId: 'mock-w1', name: '한돈 삼겹살', imageUrl: sampleParty },
      { productId: 'mock-w2', name: '꼬마김밥 세트', imageUrl: sampleKimbap },
      { productId: 'mock-w3', name: '밀키트 파스타', imageUrl: sampleKit },
    ],
  } satisfies MyWishesPreview,
  taste: {
    householdSize: 'THREE_FOUR',
    allergyCount: 2,
    cannotEatCount: 3,
  } satisfies MyTastePreview,
  pantry: {
    totalCount: 8,
    names: ['간장', '참기름', '고추장', '소금', '설탕', '후추', '식용유', '다진마늘'],
  } satisfies MyPantryPreview,
};

const mockDelay = (signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const cancel = () => reject(new ApiError('CANCELED', '요청이 취소됐어요'));
    if (signal?.aborted) return cancel();
    const onAbort = () => {
      clearTimeout(timer);
      cancel();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, 100);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

export const isMyPageMock = (): boolean =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

const getMockScenario = (): string | null =>
  import.meta.env.DEV && isMyPageMock()
    ? new URLSearchParams(window.location.search).get('mock')
    : null;

export const formatOrderSummary = (
  orderedAt: string,
  paidAmount: number,
): FormattedOrderSummary => {
  const amount = `${paidAmount.toLocaleString('ko-KR')}원`;
  const date = new Date(orderedAt);
  if (Number.isNaN(date.getTime())) return { date: null, amount };
  const parts = KST_MONTH_DAY.formatToParts(date);
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return { date: month && day ? `${month}.${day}` : null, amount };
};

export const formatTasteSummary = (taste: MyTastePreview): string | null => {
  const parts = [
    taste.householdSize ? (HOUSEHOLD_LABEL_MAP[taste.householdSize] ?? taste.householdSize) : null,
    taste.allergyCount > 0 ? `알레르기 ${taste.allergyCount}` : null,
    taste.cannotEatCount > 0 ? `못 먹는 재료 ${taste.cannotEatCount}` : null,
  ].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(', ') : null;
};

export const formatPantrySummary = (pantry: MyPantryPreview): string | null => {
  if (pantry.names.length === 0) return null;
  const visible = pantry.names.slice(0, 3).join(', ');
  const rest = Math.max(pantry.totalCount, pantry.names.length) - 3;
  return rest > 0 ? `${visible} 외 ${rest}개` : visible;
};

export const getMyProfile = async (): Promise<MyProfile> => {
  if (!isMyPageMock()) return api.get<MyProfile>('/v1/users/me');
  await mockDelay();
  if (getMockScenario() === MYPAGE_MOCK_SCENARIO.ERROR) {
    throw new ApiError('INTERNAL_ERROR', MYPAGE_COPY.toast.retryLater, 500);
  }
  return { ...mockProfile };
};

export const checkNicknameAvailability = async (
  nickname: string,
  signal?: AbortSignal,
): Promise<NicknameAvailability> => {
  if (!isMyPageMock()) {
    return api.get<NicknameAvailability>('/v1/users/nickname-availability', {
      params: { nickname },
      signal,
    });
  }
  await mockDelay(signal);
  const normalized = nickname.normalize('NFC');
  if (!NICKNAME_PATTERN.test(normalized)) {
    return { nickname: normalized, available: false, reason: 'INVALID_FORMAT' };
  }
  if (normalized === MOCK_DUPLICATED_NICKNAME || normalized === mockProfile.nickname) {
    return { nickname: normalized, available: false, reason: 'DUPLICATED' };
  }
  return { nickname: normalized, available: true, reason: null };
};

export const updateMyProfile = async (payload: UpdateMyProfilePayload): Promise<UpdatedProfile> => {
  if (isMyPageMock()) {
    await mockDelay();
    if (payload.nickname === MOCK_DUPLICATED_NICKNAME) {
      throw new ApiError(
        MYPAGE_ERROR_CODES.NICKNAME_DUPLICATED,
        MYPAGE_COPY.profileEdit.duplicatedError,
        409,
      );
    }
    if (payload.nickname !== undefined)
      mockProfile = { ...mockProfile, nickname: payload.nickname };
    if (payload.profileImage) {
      if (mockAvatarObjectUrl) URL.revokeObjectURL(mockAvatarObjectUrl);
      mockAvatarObjectUrl = URL.createObjectURL(payload.profileImage);
      mockProfile = { ...mockProfile, profileImageUrl: mockAvatarObjectUrl };
    }
    const { userId, nickname, profileImageUrl } = mockProfile;
    return { userId, nickname, profileImageUrl };
  }
  const formData = new FormData();
  if (payload.nickname !== undefined) formData.append('nickname', payload.nickname);
  if (payload.profileImage) formData.append('profileImage', payload.profileImage);
  // axiosInstance 기본 application/json 헤더를 제거해 브라우저가 multipart boundary를 생성하게 함
  return api.patch<UpdatedProfile>('/v1/users/me', formData, {
    headers: { 'Content-Type': undefined },
  });
};

export const logout = async (): Promise<void> => {
  if (isMyPageMock()) return mockDelay();
  await api.post<null>('/v1/auth/logout');
};

export const withdrawAccount = async (): Promise<{ requestId: string }> => {
  if (!isMyPageMock()) {
    return api.delete<{ requestId: string }>('/v1/users/me', { data: { agreed: true } });
  }
  await mockDelay();
  if (getMockScenario() === MYPAGE_MOCK_SCENARIO.WITHDRAW_ERROR) {
    throw new ApiError(MYPAGE_ERROR_CODES.WITHDRAWAL_FAILED, MYPAGE_COPY.toast.retryLater, 500);
  }
  return { requestId: 'mock-withdraw-1' };
};

export const getMyCombosPreview = async (): Promise<MyCombosPreview> => {
  if (isMyPageMock()) {
    if (getMockScenario() === MYPAGE_MOCK_SCENARIO.EMPTY) {
      await mockDelay();
      return { totalCount: 0, items: [] };
    }
    const list = await getMyCombos();
    return {
      totalCount: list.length,
      items: list.slice(0, 3).map((item) => ({
        id: item.id,
        title: item.title,
        imageUrl: item.image ?? null,
      })),
    };
  }
  const data = await api.get<{
    totalCount: number;
    items: { savedCombinationId: string; title: string; imageUrl: string | null }[];
  }>('/v1/my-combinations', { params: { tab: 'SAVED', size: 3 } });
  return {
    totalCount: data.totalCount,
    items: data.items
      .slice(0, 3)
      .map((i) => ({ id: i.savedCombinationId, title: i.title, imageUrl: i.imageUrl })),
  };
};

export const getRecentOrderPreview = async (): Promise<RecentOrderPreview | null> => {
  if (isMyPageMock()) {
    await mockDelay();
    return getMockScenario() === MYPAGE_MOCK_SCENARIO.EMPTY ? null : MOCK_DATA.order;
  }
  const data = await api.get<{ items: RecentOrderPreview[] }>('/v1/orders', {
    params: { size: 1 },
  });
  return data.items[0] ?? null;
};

export const getMyWishesPreview = async (): Promise<MyWishesPreview> => {
  if (isMyPageMock()) {
    await mockDelay();
    return getMockScenario() === MYPAGE_MOCK_SCENARIO.EMPTY
      ? { allCount: 0, items: [] }
      : MOCK_DATA.wishes;
  }
  const data = await api.get<MyWishesPreview>('/v1/wishes', { params: { size: 3 } });
  return { allCount: data.allCount, items: data.items.slice(0, 3) };
};

export const getMyTastePreview = async (): Promise<MyTastePreview> => {
  if (isMyPageMock()) {
    await mockDelay();
    return getMockScenario() === MYPAGE_MOCK_SCENARIO.EMPTY
      ? { householdSize: null, allergyCount: 0, cannotEatCount: 0 }
      : MOCK_DATA.taste;
  }
  const data = await api.get<{
    householdSize: string | null;
    allergy: { none: boolean; allergens?: unknown[]; customAllergens?: string[] } | null;
    cannotEatIngredients?: unknown[] | null;
    cannotEatEntries?: unknown[] | null;
  }>('/v1/preferences/me');
  const allergyCount =
    data.allergy && !data.allergy.none
      ? (data.allergy.allergens?.length ?? 0) + (data.allergy.customAllergens?.length ?? 0)
      : 0;
  return {
    householdSize: data.householdSize,
    allergyCount,
    cannotEatCount: data.cannotEatEntries?.length ?? data.cannotEatIngredients?.length ?? 0,
  };
};

export const getMyPantryPreview = async (): Promise<MyPantryPreview> => {
  if (isMyPageMock()) {
    await mockDelay();
    return getMockScenario() === MYPAGE_MOCK_SCENARIO.EMPTY
      ? { totalCount: 0, names: [] }
      : MOCK_DATA.pantry;
  }
  const data = await api.get<{ totalCount: number; items: { name: string }[] }>(
    '/v1/preferences/me/seasonings',
  );
  return { totalCount: data.totalCount, names: data.items.map((item) => item.name) };
};
