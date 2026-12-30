import { COMBO_DETAIL_TOAST_COPY } from '@/constants/comboDetail';
import { api, ApiError } from '@/lib';
import { addCartCombination, type AddCartCombinationRequest } from '@/services/cartService';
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

export type ComboSourceType = 'SAVED' | 'PURCHASED' | 'FEED';

export const toComboSourceType = (value: string | null): ComboSourceType =>
  value === 'SAVED' || value === 'PURCHASED' ? value : 'FEED';

export interface ComboDetail {
  id: string;
  title: string;
  image?: string;
  isMine: boolean;
  saved?: boolean;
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

interface DetailItemDto {
  productId: string;
  name: string;
  imageUrl: string | null;
  price: number | null;
  discountPrice: number | null;
  quantity: number;
  soldOut: boolean;
}

interface MyComboDetailDto {
  title: string;
  saved: boolean;
  imageUrl: string | null;
  purchasedAt: string | null;
  shared: boolean;
  feedId: string | null;
  items: DetailItemDto[];
}

interface FeedDetailDto {
  feedId: string;
  imageUrls: string[];
  title: string;
  intro: string | null;
  sharedAt: string;
  author: { nickname: string; profileImageUrl: string | null };
  hashtags: string[];
  likeCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  isMine: boolean;
  items: DetailItemDto[];
}

const toDetailItems = (items: DetailItemDto[]): ComboDetailItem[] =>
  items.map((item, index) => ({
    id: `${item.productId}:${index}`,
    productId: item.productId,
    name: item.name,
    price: item.discountPrice ?? item.price ?? 0,
    quantity: item.quantity,
    image: item.imageUrl ?? undefined,
    soldOut: item.soldOut,
  }));

const feedPath = (feedId: string) => `/v1/feeds/${encodeURIComponent(feedId)}`;

const fromFeed = (feed: FeedDetailDto) => ({
  author: {
    name: feed.author.nickname,
    avatar: feed.author.profileImageUrl ?? undefined,
    sharedAt: feed.sharedAt,
  },
  intro: feed.intro ?? undefined,
  hashtags: feed.hashtags,
  likeCount: feed.likeCount,
  liked: feed.likedByMe,
  bookmarked: feed.bookmarkedByMe,
});

const getRealComboDetail = async (id: string, type: ComboSourceType): Promise<ComboDetail> => {
  if (type === 'FEED') {
    const feed = await api.get<FeedDetailDto>(feedPath(id));
    return {
      id,
      title: feed.title,
      image: feed.imageUrls[0],
      isMine: feed.isMine,
      shared: true,
      ...fromFeed(feed),
      items: toDetailItems(feed.items),
    };
  }
  const mine = await api.get<MyComboDetailDto>(`/v1/my-combinations/${encodeURIComponent(id)}`, {
    params: { type },
  });
  const feed = mine.feedId
    ? await api.get<FeedDetailDto>(feedPath(mine.feedId)).catch(() => null)
    : null;
  return {
    id,
    title: mine.title,
    image: mine.imageUrl ?? undefined,
    isMine: true,
    saved: mine.saved,
    shared: mine.shared,
    paidAt: mine.purchasedAt ?? undefined,
    hashtags: [],
    likeCount: 0,
    liked: false,
    bookmarked: false,
    ...(feed && fromFeed(feed)),
    items: toDetailItems(mine.items),
  };
};

export const getComboDetail = async (
  comboId: string,
  type: ComboSourceType = 'FEED',
): Promise<ComboDetail> => {
  if (!isMyComboMock()) return getRealComboDetail(comboId, type);
  await delay();
  return structuredClone(findDetail(comboId));
};

// TODO: community-service 좋아요 API가 나오면 api.put, api.delete로 연결
export const setComboLike = async (comboId: string, liked: boolean) => {
  if (!isMyComboMock()) {
    throw new ApiError('LIKE_NOT_READY', COMBO_DETAIL_TOAST_COPY.likeFailed, 503);
  }
  await delay();
  const detail = findDetail(comboId);
  if (detail.liked !== liked) detail.likeCount += liked ? 1 : -1;
  detail.liked = liked;
  return { liked, likeCount: detail.likeCount };
};

export const setComboBookmark = async (comboId: string, bookmarked: boolean) => {
  if (!isMyComboMock()) {
    const path = `${feedPath(comboId)}/bookmark`;
    await (bookmarked ? api.put(path) : api.delete(path));
    return { bookmarked };
  }
  await delay();
  findDetail(comboId).bookmarked = bookmarked;
  return { bookmarked };
};

const CART_SOURCE: Record<ComboSourceType, AddCartCombinationRequest['sourceType']> = {
  SAVED: 'SAVED_COMBINATION',
  PURCHASED: 'PURCHASED_COMBINATION',
  FEED: 'FEED',
};

export const addComboDetailToCart = async (comboId: string, type: ComboSourceType = 'FEED') => {
  if (!isMyComboMock()) {
    return addCartCombination({ sourceType: CART_SOURCE[type], sourceId: comboId });
  }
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

export const deleteComboDetail = async (
  comboId: string,
  { fail = false, type = 'SAVED' }: { fail?: boolean; type?: ComboSourceType } = {},
) => {
  if (!isMyComboMock()) {
    await api.put(
      `/v1/my-combinations/${encodeURIComponent(comboId)}/saved`,
      { saved: false },
      { params: { type } },
    );
    return;
  }
  await delay();
  findDetail(comboId);
  if (fail) throw new ApiError('COMBO_DELETE_FAILED', '조합을 삭제하지 못했어요', 500);
  removeFromMyCombos(comboId);
};
