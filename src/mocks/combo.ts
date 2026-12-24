import type { Combo } from '@/services/comboService';

// TODO: 조합 API 확정 후 서버 데이터로 교체, 대표 이미지와 상품 이미지는 API 응답 값 사용
export const MOCK_COMBOS: Combo[] = [
  {
    id: 'draft-1',
    title: '민서의 공룡 탐험 소풍',
    version: 1,
    savedToMyCombos: false,
    totalPrice: 19960,
    budgetSteps: [11580, 15770, 19960, 26280],
    budgetStep: 2,
    reason: '비스킷은 자주 담던 간식이라 넣었어요',
    sections: [
      {
        id: 'main-1',
        label: '메인 요리',
        title: '공룡 모양 주먹밥',
        addLabel: 'ingredient',
        items: [
          { id: 'ci-1', productId: 'p-1', name: '주먹밥 공룡 틀', price: 3900, quantity: 1 },
          {
            id: 'ci-2',
            productId: 'p-2',
            name: '조미김 전장 10매',
            price: 4200,
            quantity: 1,
            allergen: '대두',
          },
          { id: 'ci-3', productId: 'p-3', name: '꼬마김밥 1줄', price: 2560, quantity: 1 },
        ],
      },
      {
        id: 'snacks',
        label: '',
        title: '음료와 간식',
        addLabel: 'product',
        items: [
          { id: 'ci-4', productId: 'p-4', name: '동물 모양 비스킷', price: 2980, quantity: 1 },
          { id: 'ci-5', productId: 'p-5', name: '방울토마토 500g', price: 6320, quantity: 1 },
        ],
      },
    ],
    pantryExcluded: ['간장', '참기름', '소금', '설탕'],
  },
];
