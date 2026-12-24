import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import {
  parseHomeCard,
  type HomeCardDto,
  type HomeFeedParams,
  type HomeSwipeAdapter,
  type HomeSwipeProduct,
} from './homeSwipeService';

const PAGE_SIZE = 7;
const MOCK_WISHLIST_BASE_COUNT = 12;

const MOCK_CARD_DTOS: HomeCardDto[] = [
  {
    productId: 'prod-101',
    skuId: 'prod-101',
    cardToken: 'mock-token-101',
    brand: '바른집밥',
    name: '한입 꼬마김밥 세트 10줄',
    category: '간편식',
    rating: 4.8,
    reviewCount: 312,
    price: 10500,
    discountPrice: 8900,
    discountRate: 15,
    imageUrls: [sampleKimbap, sampleKit, sampleParty, sampleKimbap, sampleKit],
    rankLabel: '간편식 인기',
    rankText: '1위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-102',
    skuId: 'prod-102',
    cardToken: 'mock-token-102',
    brand: '오늘의식탁',
    name: '홈파티 핑거푸드 플래터 세트',
    category: '안주',
    rating: 4.9,
    reviewCount: 184,
    price: 22000,
    discountPrice: 18900,
    discountRate: 14,
    imageUrls: [sampleParty, sampleKimbap, sampleKit],
    rankLabel: '안주 인기',
    rankText: '1위',
    wished: true,
    soldOut: false,
  },
  {
    productId: 'prod-103',
    skuId: 'prod-103',
    cardToken: 'mock-token-103',
    brand: '초록부엌',
    name: '속재료 꽉찬 집김밥 밀키트 4인분',
    category: '밀키트',
    rating: 4.7,
    reviewCount: 245,
    price: 13900,
    discountPrice: 11900,
    discountRate: 14,
    imageUrls: [sampleKit, sampleKimbap, sampleParty],
    rankLabel: '밀키트 인기',
    rankText: '2위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-104',
    skuId: 'prod-104',
    cardToken: 'mock-token-104',
    brand: '고소당',
    name: '크리스피 현미 김부각 스낵 3봉',
    category: '간식',
    rating: 4.8,
    reviewCount: 428,
    price: 8500,
    discountPrice: 6900,
    discountRate: 19,
    imageUrls: [sampleKimbap, sampleParty, sampleKit],
    rankLabel: '간식 인기',
    rankText: '1위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-105',
    skuId: 'prod-105',
    cardToken: 'mock-token-105',
    brand: '산뜻음료',
    name: '자몽 허니 스파클링 제로 6캔',
    category: '음료',
    rating: 4.6,
    reviewCount: 159,
    price: 8800,
    discountPrice: 7400,
    discountRate: 16,
    imageUrls: [sampleParty, sampleKit],
    rankLabel: '음료 인기',
    rankText: '3위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-106',
    skuId: 'prod-106',
    cardToken: 'mock-token-106',
    brand: '바른집밥',
    name: '매콤 진미채 주먹밥 8입',
    category: '간편식',
    rating: 4.7,
    reviewCount: 97,
    price: 9200,
    discountPrice: 7900,
    discountRate: 14,
    imageUrls: [sampleKimbap, sampleKit],
    rankLabel: '간편식 인기',
    rankText: '2위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-107',
    skuId: 'prod-107',
    cardToken: 'mock-token-107',
    brand: '치즈공방',
    name: '트러플 브리치즈 크래커 플래터',
    category: '안주',
    rating: 4.9,
    reviewCount: 211,
    price: 18500,
    discountPrice: 15900,
    discountRate: 14,
    imageUrls: [sampleParty, sampleKimbap],
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-108',
    skuId: 'prod-108',
    cardToken: 'mock-token-108',
    brand: '초록부엌',
    name: '유부초밥 달콤간장 키트 2인분',
    category: '밀키트',
    rating: 4.5,
    reviewCount: 132,
    price: 7500,
    discountPrice: 6500,
    discountRate: 13,
    imageUrls: [sampleKit, sampleKimbap],
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-109',
    skuId: 'prod-109',
    cardToken: 'mock-token-109',
    brand: '고소당',
    name: '구운 아몬드 허니버터 믹스 250g',
    category: '간식',
    rating: 4.8,
    reviewCount: 389,
    price: 9900,
    discountPrice: 8200,
    discountRate: 17,
    imageUrls: [sampleParty, sampleKit],
    rankLabel: '간식 인기',
    rankText: '2위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-110',
    skuId: 'prod-110',
    cardToken: 'mock-token-110',
    brand: '산뜻음료',
    name: '유자 캐모마일 아이스티 500ml 4병',
    category: '음료',
    rating: 4.7,
    reviewCount: 204,
    price: 10800,
    discountPrice: 9200,
    discountRate: 15,
    imageUrls: [sampleParty, sampleKimbap],
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-111',
    skuId: 'prod-111',
    cardToken: 'mock-token-111',
    brand: '바른집밥',
    name: '불고기 계란말이 도시락 2팩',
    category: '간편식',
    rating: 4.8,
    reviewCount: 276,
    price: 12900,
    discountPrice: 10900,
    discountRate: 16,
    imageUrls: [sampleKimbap, sampleKit, sampleParty],
    rankLabel: '간편식 인기',
    rankText: '3위',
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-112',
    skuId: 'prod-112',
    cardToken: 'mock-token-112',
    brand: '치즈공방',
    name: '바질 카프레제 올리브 꼬치 세트',
    category: '안주',
    rating: 4.9,
    reviewCount: 165,
    price: 15800,
    discountPrice: 13400,
    discountRate: 15,
    imageUrls: [sampleParty, sampleKit],
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-113',
    skuId: 'prod-113',
    cardToken: 'mock-token-113',
    brand: '초록부엌',
    name: '명란 아보카도 비빔밥 키트',
    category: '밀키트',
    rating: 4.6,
    reviewCount: 88,
    price: 14500,
    discountPrice: 12400,
    discountRate: 14,
    imageUrls: [sampleKit, sampleParty],
    wished: false,
    soldOut: false,
  },
  {
    productId: 'prod-114',
    skuId: 'prod-114',
    cardToken: 'mock-token-114',
    brand: '고소당',
    name: '시그니처 말차 휘낭시에 6입',
    category: '간식',
    rating: 4.9,
    reviewCount: 512,
    price: 16900,
    discountPrice: 14900,
    discountRate: 12,
    imageUrls: [sampleParty, sampleKimbap],
    rankLabel: '간식 인기',
    rankText: '3위',
    wished: false,
    soldOut: true,
  },
];

const MOCK_PRODUCTS = MOCK_CARD_DTOS.map(parseHomeCard).filter(
  (card): card is HomeSwipeProduct => card !== null,
);

const wishedState = new Map<string, boolean>(MOCK_PRODUCTS.map((item) => [item.id, item.isWished]));
let wishlistCount = MOCK_WISHLIST_BASE_COUNT;

const buildOrderedList = ({ feed, category }: HomeFeedParams) => {
  const filtered =
    feed === 'popular' && category !== '전체'
      ? MOCK_PRODUCTS.filter((item) => item.category === category)
      : MOCK_PRODUCTS;
  const base = filtered.length > 0 ? filtered : MOCK_PRODUCTS;

  const ordered =
    feed === 'taste'
      ? [...base]
          .sort(
            (a, b) => Number(a.soldOut) - Number(b.soldOut) || (b.rating ?? 0) - (a.rating ?? 0),
          )
          .map((item, idx) => ({
            ...item,
            rankBadge: idx < 3 ? { label: '취향 맞춤', rank: `${idx + 1}위` } : item.rankBadge,
          }))
      : base;

  return ordered.map((item) => ({
    ...item,
    isWished: wishedState.get(item.id) ?? item.isWished,
  }));
};

export const mockHomeSwipeAdapter: HomeSwipeAdapter = {
  async fetchCards(params) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
    const list = buildOrderedList(params);
    const offset = params.cursor ? Number.parseInt(params.cursor, 10) || 0 : 0;
    const items = list.slice(offset, offset + PAGE_SIZE);
    const nextOffset = offset + items.length;
    const exhausted = nextOffset >= list.length;

    return {
      items,
      wishlistCount,
      nextCursor: exhausted ? null : String(nextOffset),
      exhausted,
    };
  },

  async submitSwipe({ productId }) {
    return { pendingActionId: `mock-pending-${productId}-${Date.now()}` };
  },

  async undoSwipe() {
    return;
  },

  async toggleWishlist(productId, nextWished) {
    const prev = wishedState.get(productId) ?? false;
    if (prev !== nextWished) {
      wishedState.set(productId, nextWished);
      wishlistCount = Math.max(0, wishlistCount + (nextWished ? 1 : -1));
    }
  },

  async addToCart() {
    return {};
  },
};
