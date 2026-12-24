import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import type { HomeFeedPage, HomeFeedParams, HomeSwipeProduct } from './homeSwipeService';

const IMG = { k: sampleKimbap, t: sampleKit, p: sampleParty } as const;
const ROWS = [
  '101|바른집밥|한입 꼬마김밥 세트 10줄|간편식|4.8|312|10500|8900|ktpkt|간편식 인기|1위|',
  '102|오늘의식탁|홈파티 핑거푸드 플래터 세트|안주|4.9|184|22000|18900|pkt|안주 인기|1위|w',
  '103|초록부엌|속재료 꽉찬 집김밥 밀키트 4인분|밀키트|4.7|245|13900|11900|tkp|밀키트 인기|2위|',
  '104|고소당|크리스피 현미 김부각 스낵 3봉|간식|4.8|428|8500|6900|kpt|간식 인기|1위|',
  '105|산뜻음료|자몽 허니 스파클링 제로 6캔|음료|4.6|159|8800|7400|pt|음료 인기|3위|',
  '106|바른집밥|매콤 진미채 주먹밥 8입|간편식|4.7|97|9200|7900|kt|간편식 인기|2위|',
  '107|치즈공방|트러플 브리치즈 크래커 플래터|안주|4.9|211|18500|15900|pk|||',
  '108|초록부엌|유부초밥 달콤간장 키트 2인분|밀키트|4.5|132|7500|6500|tk|||',
  '109|고소당|구운 아몬드 허니버터 믹스 250g|간식|4.8|389|9900|8200|pt|간식 인기|2위|',
  '110|산뜻음료|유자 캐모마일 아이스티 500ml 4병|음료|4.7|204|10800|9200|pk|||',
  '111|바른집밥|불고기 계란말이 도시락 2팩|간편식|4.8|276|12900|10900|ktp|간편식 인기|3위|',
  '112|치즈공방|바질 카프레제 올리브 꼬치 세트|안주|4.9|165|15800|13400|pt|||',
  '113|초록부엌|명란 아보카도 비빔밥 키트|밀키트|4.6|88|14500|12400|tp|||',
  '114|고소당|시그니처 말차 휘낭시에 6입|간식|4.9|512|16900|14900|pk|간식 인기|3위|s',
];

const PRODUCTS: HomeSwipeProduct[] = ROWS.map((row) => {
  const [n, brand, name, category, r, rev, orig, sale, imgs, rl, rt, flags] = row.split('|');
  const [originalPrice, price] = [+orig, +sale];
  return {
    id: `prod-${n}`,
    skuId: `prod-${n}`,
    cardToken: `mock-token-${n}`,
    brand,
    name,
    category,
    rating: +r,
    reviewCount: +rev,
    price,
    originalPrice,
    discountRate: Math.round(((originalPrice - price) / originalPrice) * 100),
    images: [...imgs].map((k) => IMG[k as keyof typeof IMG]),
    rankBadge: rl && rt ? { label: rl, rank: rt } : undefined,
    isWished: flags.includes('w'),
    soldOut: flags.includes('s'),
  };
});

const wished = new Map(PRODUCTS.map((i) => [i.id, i.isWished]));
let wishlistCount = 12;

export const mockHomeSwipe = {
  async fetchCards({ feed, category, cursor }: HomeFeedParams): Promise<HomeFeedPage> {
    await new Promise((r) => setTimeout(r, 100));
    const filtered =
      feed === 'popular' && category !== '전체'
        ? PRODUCTS.filter((i) => i.category === category)
        : PRODUCTS;
    const base = filtered.length ? filtered : PRODUCTS;
    const ordered =
      feed === 'taste'
        ? [...base]
            .sort((a, b) => +a.soldOut - +b.soldOut || (b.rating ?? 0) - (a.rating ?? 0))
            .map((i, idx) =>
              idx < 3 ? { ...i, rankBadge: { label: '취향 맞춤', rank: `${idx + 1}위` } } : i,
            )
        : base;
    const list = ordered.map((i) => ({ ...i, isWished: wished.get(i.id) ?? i.isWished }));
    const offset = cursor ? parseInt(cursor, 10) || 0 : 0;
    const items = list.slice(offset, offset + 7);
    const next = offset + items.length;
    return {
      items,
      wishlistCount,
      nextCursor: next >= list.length ? null : String(next),
      exhausted: next >= list.length,
    };
  },
  submitSwipe: async ({ productId }: { productId: string }) => ({
    pendingActionId: `mock-pending-${productId}-${Date.now()}`,
  }),
  undoSwipe: async (p: { pendingActionId: string; productId: string }) => void p,
  async toggleWishlist(id: string, next: boolean) {
    if ((wished.get(id) ?? false) !== next) {
      wished.set(id, next);
      wishlistCount = Math.max(0, wishlistCount + (next ? 1 : -1));
    }
  },
  addToCart: async (id: string, skuId?: string): Promise<{ cartCount?: number }> => (
    void id,
    void skuId,
    {}
  ),
};
