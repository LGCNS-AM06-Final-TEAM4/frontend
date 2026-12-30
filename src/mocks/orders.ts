import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import type { OrderDetail, OrderHistoryItem } from '@/services/orderService';

// TODO: 주문 내역 API(ORD-013) 실서버 확인 후 지우기
export const MOCK_ORDER_HISTORY: OrderHistoryItem[] = [
  {
    orderId: 'ord-mock-4',
    orderedAt: '2026-12-08T03:20:00Z',
    status: 'PAID',
    paidAmount: 15960,
    itemCount: 2,
    representativeName: '비비고 왕교자 1.05kg 외 1개',
    thumbnailUrl: null,
    fallbackImageUrl: null,
    orderType: 'PRODUCTS',
    purchaseCombinationIds: [],
  },
  {
    orderId: 'ord-mock-3',
    orderedAt: '2026-12-01T02:10:00Z',
    status: 'PAID',
    paidAmount: 52400,
    itemCount: 8,
    representativeName: '공룡 탐험 소풍',
    thumbnailUrl: sampleKimbap,
    fallbackImageUrl: null,
    orderType: 'COMBINATION',
    purchaseCombinationIds: ['mine-paid'],
  },
  {
    orderId: 'ord-mock-2',
    orderedAt: '2026-11-24T09:40:00Z',
    status: 'PAID',
    paidAmount: 86900,
    itemCount: 11,
    representativeName: '크리스마스 홈파티',
    thumbnailUrl: sampleParty,
    fallbackImageUrl: null,
    orderType: 'COMBINATION',
    purchaseCombinationIds: ['mine-paid'],
  },
  {
    orderId: 'ord-mock-1',
    orderedAt: '2026-11-10T05:00:00Z',
    status: 'PAID',
    paidAmount: 64300,
    itemCount: 9,
    representativeName: '글램핑 바비큐',
    thumbnailUrl: sampleKit,
    fallbackImageUrl: null,
    orderType: 'COMBINATION',
    purchaseCombinationIds: ['mine-paid'],
  },
];

// TODO: 주문 상세 API(ORD-014) 실서버 확인 후 지우기
export const MOCK_ORDER_DETAILS: Record<string, OrderDetail> = {
  'ord-mock-4': {
    orderId: 'ord-mock-4',
    orderedAt: '2026-12-08T03:20:00Z',
    status: 'PAID',
    orderType: 'PRODUCTS',
    paidAmount: 15960,
    items: [
      {
        productId: '1',
        skuId: '1',
        name: '동물 모양 비스킷',
        optionName: null,
        imageUrl: null,
        price: 2980,
        quantity: 1,
        amount: 2980,
      },
      {
        productId: '2',
        skuId: '2',
        name: '비비고 왕교자 1.05kg',
        optionName: null,
        imageUrl: null,
        price: 12980,
        quantity: 1,
        amount: 12980,
      },
    ],
    purchasedCombinations: [],
  },
};

export const MOCK_REORDER_SOLD_OUT: Record<string, number> = { 'ord-mock-2': 1 };
