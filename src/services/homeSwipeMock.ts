import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import { DISLIKE_REASON_LABEL } from '@/constants/homeDislike';
import { useCartStore } from '@/stores/useCartStore';
import { useSwipeStore, type DislikeReason } from '@/stores/useSwipeStore';
import type {
  HomeCategory,
  HomeDailySummary,
  HomeEndPreview,
  HomeFeedPage,
  HomeFeedParams,
  HomeProductsPage,
  HomeProductsRequest,
  HomeScopeRequest,
  HomeSession,
  HomeSwipeProduct,
} from './homeSwipeService';

const IMG = { k: sampleKimbap, t: sampleKit, p: sampleParty } as const;
const ROWS = [
  '101|바른집밥|한입 꼬마김밥 세트 10줄|convenience_meal|4.8|312|10500|8900|ktpkt|간편식 인기|1위||계란,햄,어묵,시금치,단무지,당근,참기름',
  '102|오늘의식탁|홈파티 핑거푸드 플래터 세트|side_deli|4.9|184|22000|18900|pkt|안주 인기|1위|w|새우,치즈,토마토,올리브,밀가루',
  '103|초록부엌|속재료 꽉찬 집김밥 밀키트 4인분|convenience_meal|4.7|245|13900|11900|tkp|밀키트 인기|2위||계란,햄,시금치,당근,우엉,김',
  '104|고소당|크리스피 현미 김부각 스낵 3봉|snack_dessert|4.8|428|8500|6900|kpt|간식 인기|1위||김,현미,찹쌀,참깨',
  '105|산뜻음료|자몽 허니 스파클링 제로 6캔|beverage_coffee|4.6|159|8800|7400|pt|음료 인기|3위||자몽,꿀,탄산수',
  '106|바른집밥|매콤 진미채 주먹밥 8입|convenience_meal|4.7|97|9200|7900|kt|간편식 인기|2위||진미채,쌀,고추장,마요네즈,김',
  '107|치즈공방|트러플 브리치즈 크래커 플래터|dairy|4.9|211|18500|15900|pk||||치즈,트러플,밀가루,꿀',
  '108|초록부엌|유부초밥 달콤간장 키트 2인분|rice_noodle_tofu|4.5|132|7500|6500|tk||||유부,쌀,간장,참깨',
  '109|고소당|구운 아몬드 허니버터 믹스 250g|fruit_nut|4.8|389|9900|8200|pt|간식 인기|2위||아몬드,꿀,버터',
  '110|산뜻음료|유자 캐모마일 아이스티 500ml 4병|beverage_coffee|4.7|204|10800|9200|pk||||유자,캐모마일,설탕',
  '111|바른집밥|불고기 계란말이 도시락 2팩|convenience_meal|4.8|276|12900|10900|ktp|간편식 인기|3위||소고기,계란,쌀,당근,간장',
  '112|치즈공방|바질 카프레제 올리브 꼬치 세트|side_deli|4.9|165|15800|13400|pt||||치즈,토마토,바질,올리브',
  '113|초록부엌|명란 아보카도 비빔밥 키트|seafood|4.6|88|14500|12400|tp||||명란,아보카도,쌀,계란,김',
  '114|고소당|시그니처 말차 휘낭시에 6입|snack_dessert|4.9|512|16900|14900|pk|간식 인기|3위|s|말차,버터,계란,밀가루,아몬드',
];

const SEMANTIC_IDS: Record<string, string> = Object.fromEntries(
  '계란:egg 햄:ham 어묵:fish_cake 시금치:spinach 단무지:radish_pickle 당근:carrot 참기름:sesame_oil 새우:shrimp 치즈:cheese 토마토:tomato 올리브:olive 밀가루:wheat_flour 우엉:burdock 김:seaweed 현미:brown_rice 찹쌀:glutinous_rice 참깨:sesame 자몽:grapefruit 꿀:honey 탄산수:sparkling_water 진미채:dried_squid 쌀:rice 고추장:gochujang 마요네즈:mayonnaise 트러플:truffle 유부:fried_tofu 간장:soy_sauce 아몬드:almond 버터:butter 유자:yuja 캐모마일:chamomile 설탕:sugar 소고기:beef 바질:basil 명란:pollock_roe 아보카도:avocado 말차:matcha'
    .split(' ')
    .map((v) => v.split(':')),
);

const PRODUCTS: HomeSwipeProduct[] = ROWS.map((row) => {
  const [n, brand, name, category, r, rev, orig, sale, imgs, rl, rt, flags, ings] = row.split('|');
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
    ingredients: ings.split(',').map((v) => ({ semanticId: SEMANTIC_IDS[v], name: v })),
    rankBadge: rl && rt ? { label: rl, rank: rt } : undefined,
    isWished: flags.includes('w'),
    soldOut: flags.includes('s'),
  };
});

const wished = new Map(PRODUCTS.map((i) => [i.id, i.isWished]));
let wishlistCount = 12;

const CATEGORIES: HomeCategory[] =
  ':전체 convenience_meal:간편식·밀키트 meat_egg:고기·달걀 seafood:해산물 vegetable:채소 rice_noodle_tofu:쌀·면·두부 dairy:유제품 side_deli:반찬·델리 snack_dessert:간식·디저트 fruit_nut:과일·견과 beverage_coffee:음료·커피 health_food:건강식품 seasoning_oil:양념·오일'
    .split(' ')
    .map((v, order) => {
      const [id, name] = v.split(':');
      return { categoryId: id || null, name, order };
    });

const LIST_SIZE = 6;
let session: HomeSession | null = null;

const delay = (ms = 100) => new Promise((r) => setTimeout(r, ms));
const inCategory = (id: string | null) =>
  id ? PRODUCTS.filter((i) => i.category === id) : PRODUCTS;
// 서버처럼 요청 계약을 어기면 거절해 화면 쪽 실수를 개발 중에 드러냄
const reject = (when: boolean, reason: string) => {
  if (when) throw new Error(`VALIDATION_ERROR: ${reason}`);
};

export const mockHomeSwipe = {
  async fetchCategories() {
    await delay();
    return CATEGORIES;
  },
  async changeScope(r: HomeScopeRequest): Promise<HomeSession> {
    await delay();
    const same = session?.mode === r.mode && session.categoryId === r.categoryId;
    reject(r.mode === 'PERSONAL' && (r.categoryId !== null || r.view !== 'CARD'), 'personal scope');
    reject(!r.anchorProductId !== !r.snapshotVersion, 'anchor pair');
    reject(!!r.anchorProductId && (!!r.restart || r.view === 'LIST' || !same), 'anchor scope');
    if (r.sessionId) {
      reject(
        r.sessionId !== session?.sessionId ||
          r.scopeGeneration !== session.scopeGeneration ||
          r.epoch !== session.epoch ||
          r.expectedAuthorityRevision !== session.authorityRevision,
        'stale session',
      );
      reject(
        same && session?.view === 'LIST' && r.view === 'CARD' && !r.anchorProductId && !r.restart,
        'list to card without anchor',
      );
    } else reject(!!r.anchorProductId || !!r.restart, 'new session');
    const prev = r.sessionId ? session : null;
    session = {
      sessionId: prev?.sessionId ?? r.commandId,
      scopeGeneration: String(+(prev?.scopeGeneration ?? 0) + (prev && same ? 0 : 1)),
      epoch: '1',
      authorityRevision: String(+(prev?.authorityRevision ?? 0) + 1),
      snapshotVersion: '1',
      stagedSafety: null,
      mode: r.mode,
      categoryId: r.categoryId,
      view: r.view,
    };
    return session;
  },
  async fetchProducts(r: HomeProductsRequest): Promise<HomeProductsPage> {
    await delay(300);
    const anchor = 'anchorProductId' in r ? r.anchorProductId : null;
    const cursor = 'cursor' in r ? r.cursor : null;
    reject(+!!anchor + +!!cursor + +('restart' in r) !== 1, 'anchor, cursor, restart');
    reject(session?.mode !== 'POPULAR' || session.categoryId !== r.categoryId, 'list scope');
    const { excludedSemanticIds, dislikedReasonsByProduct } = useSwipeStore.getState();
    const list = inCategory(r.categoryId).filter(
      (i) =>
        dislikedReasonsByProduct[i.id]?.reason !== 'CANNOT_EAT' &&
        !i.ingredients?.some((v) => excludedSemanticIds.includes(v.semanticId)),
    );
    const at = list.findIndex((i) => i.id === (cursor ?? anchor));
    const start = Math.max(0, at);
    const next = list[start + LIST_SIZE]?.id ?? null;
    return {
      snapshotVersion: r.snapshotVersion,
      anchorFallback: !!anchor && at < 0,
      nextCursor: next,
      hasNext: next !== null,
      items: list.slice(start, start + LIST_SIZE).map((i) => ({
        productId: i.id,
        name: i.name,
        imageUrl: i.images[0] ?? null,
        price: i.originalPrice,
        discountPrice: i.price,
        discountRate: i.discountRate,
        rating: i.rating ?? 0,
        reviewCount: i.reviewCount ?? 0,
        soldOut: i.soldOut,
      })),
    };
  },
  async fetchDailySummary(preview?: HomeEndPreview): Promise<HomeDailySummary> {
    await delay();
    const { seenCount, cartItems } = useSwipeStore.getState();
    const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
    if (!preview)
      return {
        date,
        viewedCount: seenCount,
        cartAddedCount: cartItems.length,
        currentCartCount: useCartStore.getState().count,
      };
    const count = { end: 3, 'end-empty': 0, 'end-null': null }[preview];
    return { date, viewedCount: 24, cartAddedCount: count, currentCartCount: count };
  },
  async fetchCards({
    feed,
    categoryId,
    anchorProductId,
    cursor,
  }: HomeFeedParams): Promise<HomeFeedPage> {
    await delay();
    const base = feed === 'popular' ? inCategory(categoryId) : PRODUCTS;
    const ordered =
      feed === 'taste'
        ? [...base]
            .sort((a, b) => +a.soldOut - +b.soldOut || (b.rating ?? 0) - (a.rating ?? 0))
            .map((i, idx) =>
              idx < 3 ? { ...i, rankBadge: { label: '취향 맞춤', rank: `${idx + 1}위` } } : i,
            )
        : base;
    const list = ordered.map((i) => ({ ...i, isWished: wished.get(i.id) ?? i.isWished }));
    const offset = cursor
      ? parseInt(cursor, 10) || 0
      : Math.max(
          0,
          list.findIndex((i) => i.id === anchorProductId),
        );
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
  submitDislikeFeedback: async (p: { reason: DislikeReason }) => ({
    accepted: true,
    reasonLabel: DISLIKE_REASON_LABEL[p.reason],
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
