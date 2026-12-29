import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import type { ComboDetail, ComboDetailItem } from '@/services/comboDetailService';

const ITEMS: ComboDetailItem[] = [
  {
    id: 'cd-1',
    productId: 'p-1',
    name: '주먹밥 공룡 틀',
    price: 3900,
    quantity: 1,
    image: sampleKimbap,
  },
  {
    id: 'cd-2',
    productId: 'p-2',
    name: '조미김 전장 10매',
    price: 4200,
    quantity: 1,
    image: sampleKit,
  },
  {
    id: 'cd-3',
    productId: 'p-3',
    name: '사과주스 190ml 6입',
    price: 5400,
    quantity: 1,
    image: sampleParty,
  },
  {
    id: 'cd-4',
    productId: 'p-4',
    name: '방울토마토 500g',
    price: 3980,
    quantity: 1,
    image: sampleKit,
  },
  {
    id: 'cd-5',
    productId: 'p-5',
    name: '동물 모양 비스킷',
    price: 2480,
    quantity: 1,
    image: sampleParty,
  },
];

const MINE = {
  title: '공룡 탐험 소풍',
  image: sampleKimbap,
  isMine: true,
  hashtags: [],
  likeCount: 0,
  liked: false,
  bookmarked: false,
  items: ITEMS,
};

const MY_SHARED = {
  ...MINE,
  shared: true,
  paidAt: '2026-12-05',
  author: { name: '민서(나)', sharedAt: '2026-12-06' },
  intro: '아이랑 공룡 공원 소풍 가는 날 담은 조합이에요',
  hashtags: ['공룡도시락', '소풍'],
};

// TODO: 조합 상세 API 확정 후 서버 데이터로 교체, 대표 이미지와 상품 이미지는 API 응답 값 사용
export const MOCK_COMBO_DETAILS: ComboDetail[] = [
  {
    id: 'shared-1',
    title: '공룡 덕후 도시락',
    image: sampleKimbap,
    isMine: false,
    shared: true,
    author: { name: '준서맘', sharedAt: '2026-12-06' },
    intro: '공룡 좋아하는 아들 소풍날 싸 준 도시락이에요. 주먹밥 틀이 제일 인기였어요',
    hashtags: ['공룡도시락', '소풍'],
    likeCount: 187,
    liked: false,
    bookmarked: false,
    items: ITEMS,
  },
  {
    id: 'shared-soldout',
    title: '공룡 덕후 도시락',
    image: sampleKimbap,
    isMine: false,
    shared: true,
    author: { name: '준서맘', sharedAt: '2026-12-06' },
    intro: '공룡 좋아하는 아들 소풍날 싸 준 도시락이에요. 주먹밥 틀이 제일 인기였어요',
    hashtags: ['공룡도시락', '소풍'],
    likeCount: 187,
    liked: false,
    bookmarked: false,
    items: ITEMS.map((item) => (item.id === 'cd-4' ? { ...item, soldOut: true } : item)),
  },
  { id: 'mine-paid', ...MINE, shared: false, paidAt: '2026-12-05' },
  { id: 'mine-created', ...MINE, title: '크리스마스 홈파티', image: sampleParty, shared: false },
  { id: 'mine-shared', ...MY_SHARED, title: '글램핑 바비큐', image: sampleKit, likeCount: 187 },
  { id: 'mine-shared-zero', ...MY_SHARED, title: '생일 키즈 파티', likeCount: 0 },
  {
    id: 'mine-lunchbox',
    ...MINE,
    title: '보온 도시락',
    image: sampleParty,
    shared: false,
    items: ITEMS.slice(0, 4),
  },
  {
    id: 'mine-midnight',
    ...MINE,
    title: '야식 파티',
    image: sampleKit,
    shared: false,
    items: ITEMS.slice(0, 3),
  },
];
