import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import { MY_COMBO_DRAFT_POLICY } from '@/constants/myCombo';
import type {
  Combo,
  ComboAlternatives,
  ComboCandidate,
  ComboProduct,
} from '@/services/comboService';

const HOUR_MS = 60 * 60 * 1000;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR_MS).toISOString();
const expiresFrom = (createdHoursAgo: number) =>
  new Date(
    Date.now() + (MY_COMBO_DRAFT_POLICY.keepDays * 24 - createdHoursAgo) * HOUR_MS,
  ).toISOString();

// TODO: 조합 API 확정 후 서버 데이터로 교체, 대표 이미지와 상품 이미지는 API 응답 값 사용
const DRAFT: Combo = {
  id: 'draft-1',
  title: '민서의 공룡 탐험 소풍',
  image: sampleKimbap,
  updatedAt: hoursAgo(2),
  expiresAt: expiresFrom(2),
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
};

export const MOCK_COMBOS: Combo[] = [
  DRAFT,
  {
    ...structuredClone(DRAFT),
    id: 'draft-2',
    title: '크리스마스 홈파티',
    image: sampleParty,
    updatedAt: hoursAgo(26),
    expiresAt: expiresFrom(26),
  },
  {
    ...structuredClone(DRAFT),
    id: 'draft-3',
    title: '글램핑 바비큐',
    image: sampleKit,
    updatedAt: hoursAgo(72),
    expiresAt: expiresFrom(156),
  },
];

// TODO: 대체 상품, 검색 API 확정 후 서버 데이터로 교체, p-1은 대체 상품이 없는 경우(S-09c)
export const MOCK_ALTERNATIVES: Record<string, ComboAlternatives> = {
  'p-2': {
    category: '김',
    items: [
      {
        productId: 'p-2',
        name: '조미김 전장 10매',
        price: 4200,
        originalPrice: 4500,
        allergen: '대두',
        rating: 4.8,
        reviewCount: 12840,
      },
      {
        productId: 'p-21',
        name: '들기름 김 전장 8매',
        price: 4980,
        originalPrice: 5600,
        rating: 4.9,
        reviewCount: 2184,
      },
      {
        productId: 'p-22',
        name: '무조미 김밥김 10매',
        price: 3480,
        originalPrice: 3900,
        rating: 4.7,
        reviewCount: 5031,
      },
      {
        productId: 'p-23',
        name: '유기농 곱창김 5매',
        price: 5980,
        originalPrice: 6900,
        rating: 4.9,
        reviewCount: 1276,
      },
    ],
  },
  'p-3': {
    category: '김밥',
    items: [
      { productId: 'p-3', name: '꼬마김밥 1줄', price: 2560, rating: 4.6, reviewCount: 3120 },
      {
        productId: 'p-31',
        name: '참치 꼬마김밥 1줄',
        price: 2980,
        originalPrice: 3300,
        rating: 4.7,
        reviewCount: 1890,
      },
    ],
  },
  'p-4': {
    category: '비스킷',
    items: [
      {
        productId: 'p-4',
        name: '동물 모양 비스킷',
        price: 2980,
        originalPrice: 3200,
        rating: 4.8,
        reviewCount: 8420,
      },
      {
        productId: 'p-41',
        name: '공룡 모양 쿠키',
        price: 3480,
        originalPrice: 3980,
        rating: 4.7,
        reviewCount: 2210,
      },
      { productId: 'p-42', name: '통밀 미니 비스킷', price: 2480, rating: 4.5, reviewCount: 960 },
    ],
  },
  'p-5': {
    category: '토마토',
    items: [
      {
        productId: 'p-5',
        name: '방울토마토 500g',
        price: 6320,
        originalPrice: 6900,
        rating: 4.8,
        reviewCount: 10230,
      },
      {
        productId: 'p-51',
        name: '대추방울토마토 500g',
        price: 7480,
        originalPrice: 8500,
        rating: 4.9,
        reviewCount: 4310,
      },
      {
        productId: 'p-52',
        name: '스테비아 토마토 300g',
        price: 5980,
        rating: 4.6,
        reviewCount: 1520,
      },
    ],
  },
};

export const MOCK_SEARCH_POOL: ComboCandidate[] = [
  ...Object.values(MOCK_ALTERNATIVES).flatMap(({ items }) => items),
  {
    productId: 'p-61',
    name: '무항생제 계란 10구',
    price: 4980,
    originalPrice: 5300,
    rating: 4.8,
    reviewCount: 9999,
  },
  {
    productId: 'p-62',
    name: '동물복지 유정란 10구',
    price: 5980,
    originalPrice: 6900,
    rating: 4.9,
    reviewCount: 2184,
  },
  {
    productId: 'p-63',
    name: '살코기 참치 150g',
    price: 2980,
    originalPrice: 3300,
    rating: 4.7,
    reviewCount: 6120,
  },
  { productId: 'p-64', name: '슬라이스 치즈 10매', price: 4480, rating: 4.6, reviewCount: 3380 },
];

const draftItems = Object.fromEntries(
  MOCK_COMBOS[0].sections.flatMap(({ items }) => items).map((item) => [item.id, item]),
) as Record<string, ComboProduct>;

// TODO: 금액 단계를 바꾸면 서버가 구성을 다시 짜는 API(FN-CMB-020) 확정 후 제거, 단계별 합계가 budgetSteps와 같음
export const MOCK_COMPOSITIONS: Record<string, Record<number, Record<string, ComboProduct[]>>> = {
  'draft-1': {
    0: {
      'main-1': [draftItems['ci-1'], draftItems['ci-3']],
      snacks: [
        draftItems['ci-4'],
        { id: 'ci-6', productId: 'p-53', name: '방울토마토 250g', price: 2140, quantity: 1 },
      ],
    },
    1: {
      'main-1': [draftItems['ci-1'], draftItems['ci-2'], draftItems['ci-3']],
      snacks: [
        draftItems['ci-4'],
        { id: 'ci-7', productId: 'p-71', name: '사과주스 200ml', price: 2130, quantity: 1 },
      ],
    },
    2: {
      'main-1': [draftItems['ci-1'], draftItems['ci-2'], draftItems['ci-3']],
      snacks: [draftItems['ci-4'], draftItems['ci-5']],
    },
    3: {
      'main-1': [draftItems['ci-1'], draftItems['ci-2'], draftItems['ci-3']],
      snacks: [draftItems['ci-4'], { ...draftItems['ci-5'], quantity: 2 }],
    },
  },
};

MOCK_COMPOSITIONS['draft-2'] = structuredClone(MOCK_COMPOSITIONS['draft-1']);
MOCK_COMPOSITIONS['draft-3'] = structuredClone(MOCK_COMPOSITIONS['draft-1']);
