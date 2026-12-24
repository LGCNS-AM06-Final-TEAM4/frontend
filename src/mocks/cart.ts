import type { Cart, CartProduct } from '@/services/cartService';

const product = (id: string, name: string, price: number, soldOut = false): CartProduct => ({
  id,
  productId: `p-${id}`,
  name,
  price,
  quantity: 1,
  soldOut,
});

// TODO: 장바구니 API 확정 후 서버 데이터로 교체, 상품 이미지는 API 응답 값 사용
export const MOCK_CART: Cart = {
  combos: [
    {
      id: 'cc-1',
      comboId: 'draft-1',
      title: '민서의 공룡 탐험 소풍',
      author: '민서',
      items: [
        product('c1-1', '주먹밥 공룡 틀', 3900),
        product('c1-2', '조미김 전장 10매', 4200),
        product('c1-3', '방울토마토 500g', 6320, true),
        product('c1-4', '동물 모양 비스킷', 2980),
        product('c1-5', '꼬마김밥 1줄', 2560),
      ],
    },
    {
      id: 'cc-2',
      comboId: 'christmas-party',
      title: '크리스마스 홈파티',
      author: '민서',
      items: [
        product('c2-1', '냉동 새우 500g', 12900),
        product('c2-2', '훈제 오리 슬라이스', 9800),
        product('c2-3', '모짜렐라 치즈 200g', 5900),
        product('c2-4', '토르티야 8매', 4500),
        product('c2-5', '샐러드 믹스 300g', 6200),
        product('c2-6', '레드 와인 750ml', 15900),
        product('c2-7', '딸기 500g', 3500),
      ],
    },
    {
      id: 'cc-3',
      comboId: 'christmas-party-2',
      title: '크리스마스 홈파티',
      author: '지원',
      items: [
        product('c3-1', '소고기 불고기용 300g', 15900),
        product('c3-2', '떡볶이 떡 500g', 3200),
        product('c3-3', '어묵 모둠', 4800),
        product('c3-4', '케이크 시트 2호', 8900),
        product('c3-5', '생크림 500ml', 5400),
        product('c3-6', '콜라 1.5L', 3000),
      ],
    },
  ],
  items: [product('i-1', '제주 감귤 3kg', 14900), product('i-2', '비비고 왕교자 1.05kg', 12980)],
};
