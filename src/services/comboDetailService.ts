import { api, ApiError } from '@/lib';
import { MOCK_COMBO_DETAILS } from '@/mocks/comboDetail';
import { useAuthStore } from '@/stores/useAuthStore';
import { pickFallbackImage } from '@/utils/comboImage';

export interface ComboDetailItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  soldOut?: boolean;
}

export interface ComboDetailAuthor {
  name: string;
  avatar?: string;
  sharedAt: string;
}

export interface ComboDetail {
  id: string;
  title: string;
  image?: string;
  isMine: boolean;
  shared: boolean;
  paidAt?: string;
  author?: ComboDetailAuthor;
  intro?: string;
  hashtags: string[];
  likeCount: number;
  liked: boolean;
  bookmarked: boolean;
  items: ComboDetailItem[];
}

export const sumComboDetail = (items: ComboDetailItem[]) =>
  items.reduce((sum, { price, quantity, soldOut }) => (soldOut ? sum : sum + price * quantity), 0);

const MOCK_DELAY = 400;

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

const mockDetails = new Map(
  MOCK_COMBO_DETAILS.map((detail) => [detail.id, structuredClone(detail)]),
);

const findDetail = (comboId: string) => {
  const detail = mockDetails.get(comboId);
  if (!detail) throw new ApiError('COMBO_NOT_FOUND', '조합을 찾을 수 없어요', 404);
  return detail;
};

// TODO: community-service 조합 상세 조회 API(FN-COMM-008) 나오면 api.get으로 교체
export const getComboDetail = async (comboId: string): Promise<ComboDetail> => {
  await delay();
  return structuredClone(findDetail(comboId));
};

// TODO: community-service 좋아요 API(FN-COMM-009) 나오면 api.put, api.delete로 교체
export const setComboLike = async (comboId: string, liked: boolean) => {
  await delay();
  const detail = findDetail(comboId);
  if (detail.liked !== liked) detail.likeCount += liked ? 1 : -1;
  detail.liked = liked;
  return { liked, likeCount: detail.likeCount };
};

// TODO: combination-service 피드 저장 API(FN-CMB-003) 나오면 api.put, api.delete로 교체
export const setComboBookmark = async (comboId: string, bookmarked: boolean) => {
  await delay();
  findDetail(comboId).bookmarked = bookmarked;
  return { bookmarked };
};

// TODO: cart-service 조합 담기 API 나오면 api.post로 교체
export const addComboDetailToCart = async (comboId: string) => {
  await delay();
  findDetail(comboId);
};

export interface MyCombo {
  id: string;
  title: string;
  image?: string | null;
  fallbackImageUrl: string | null;
  itemCount: number;
  totalPrice: number;
  shared: boolean;
  paid: boolean;
}

export const MOCK_BROKEN_IMAGE = '/mock-broken-image.webp';

// TODO: 실API 응답의 fallbackImageUrl을 쓰게 되면 지우기 (대표 사진 없음, 둘 다 없음, 깨진 주소 순서로 확인용)
export const withMockImageFallbacks = <
  T extends { image?: string | null; fallbackImageUrl: string | null },
>(
  list: T[],
): T[] =>
  list.map((item, index) => {
    if (index === 0) return { ...item, image: null };
    if (index === 1) return { ...item, image: null, fallbackImageUrl: null };
    if (index === 2) return { ...item, image: MOCK_BROKEN_IMAGE };
    return item;
  });

const removedFromMyCombos = new Set<string>();

const deletedMyCombos = new Set<string>();

useAuthStore.subscribe((state, prev) => {
  if (state.sessionGeneration === prev.sessionGeneration) return;
  mockDetails.clear();
  MOCK_COMBO_DETAILS.forEach((detail) => mockDetails.set(detail.id, structuredClone(detail)));
  removedFromMyCombos.clear();
  deletedMyCombos.clear();
});

const removeFromMyCombos = (comboId: string) => {
  if (mockDetails.get(comboId)?.shared) {
    removedFromMyCombos.add(comboId);
    return;
  }
  mockDetails.delete(comboId);
  deletedMyCombos.add(comboId);
};

// TODO: 나만의 조합 저장 API가 생기면 지우기 (AI 조합 목업 저장을 나만의 조합 목업에도 남김)
export const addMockMyCombo = (detail: ComboDetail) => {
  removedFromMyCombos.delete(detail.id);
  deletedMyCombos.delete(detail.id);
  if (!mockDetails.has(detail.id)) mockDetails.set(detail.id, structuredClone(detail));
};

// TODO: 나만의 조합 저장 API가 생기면 지우기
export const upsertMockMyCombo = (detail: ComboDetail) => {
  const prev = isMockMyCombo(detail.id) ? mockDetails.get(detail.id) : undefined;
  removedFromMyCombos.delete(detail.id);
  deletedMyCombos.delete(detail.id);
  mockDetails.set(
    detail.id,
    structuredClone(
      prev ? { ...prev, title: detail.title, image: detail.image, items: detail.items } : detail,
    ),
  );
};

// TODO: 나만의 조합 저장 API가 생기면 지우기
export const isMockMyCombo = (comboId: string) =>
  mockDetails.has(comboId) && !removedFromMyCombos.has(comboId);

// TODO: 나만의 조합 저장 API가 생기면 지우기
export const isDeletedMockMyCombo = (comboId: string) => deletedMyCombos.has(comboId);

export const isMyComboMock = () =>
  import.meta.env.VITE_USE_REAL_API !== 'true' ||
  (import.meta.env.DEV && new URLSearchParams(window.location.search).has('mock'));

export const MY_COMBO_PAGE_SIZE = 50;

interface SavedComboDto {
  savedCombinationId: string;
  title: string;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
  itemCount: number;
  totalAmount: number;
  purchased: boolean;
  shared: boolean;
}

export const getMyCombos = async ({
  empty = false,
  fail = false,
  imageFallback = false,
} = {}): Promise<MyCombo[]> => {
  if (!isMyComboMock()) {
    const { items } = await api.get<{ items: SavedComboDto[] }>('/v1/my-combinations', {
      params: { tab: 'SAVED', size: MY_COMBO_PAGE_SIZE },
    });
    return items.map((item) => ({
      id: item.savedCombinationId,
      title: item.title,
      image: item.imageUrl,
      fallbackImageUrl: item.fallbackImageUrl,
      itemCount: item.itemCount,
      totalPrice: item.totalAmount,
      shared: item.shared,
      paid: item.purchased,
    }));
  }
  await delay();
  if (fail) throw new ApiError('MY_COMBOS_FAILED', '나만의 조합을 불러오지 못했어요', 500);
  if (empty) return [];
  const combos = [...mockDetails.values()]
    .filter(({ id, isMine }) => isMine && !removedFromMyCombos.has(id))
    .map(({ id, title, image, items, shared, paidAt }) => ({
      id,
      title,
      image,
      fallbackImageUrl: pickFallbackImage(items),
      itemCount: items.length,
      totalPrice: sumComboDetail(items),
      shared,
      paid: !!paidAt,
    }));
  return imageFallback ? withMockImageFallbacks(combos) : combos;
};

export const deleteMyCombos = async (comboIds: string[], { fail = false } = {}) => {
  if (!isMyComboMock()) {
    await api.post('/v1/my-combinations/batch-unsave', { myCombinationIds: comboIds });
    return;
  }
  await delay();
  if (fail) throw new ApiError('MY_COMBOS_DELETE_FAILED', '조합을 삭제하지 못했어요', 500);
  comboIds.forEach(removeFromMyCombos);
};

// TODO: combination-service 조합 삭제 API 나오면 api.delete로 교체
export const deleteComboDetail = async (comboId: string, { fail = false } = {}) => {
  await delay();
  findDetail(comboId);
  if (fail) throw new ApiError('COMBO_DELETE_FAILED', '조합을 삭제하지 못했어요', 500);
  removeFromMyCombos(comboId);
};
