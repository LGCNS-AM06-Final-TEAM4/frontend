import type { SituationSummary } from '@/pages/ai-cart/conditions/types';

// TODO: 조건 확인(2.9.11)에서 상황 추출 API(FN-CMB-009) 결과로 교체
export const MOCK_SITUATION_SUMMARY: SituationSummary = {
  text: '토요일에 아들 소풍 도시락 싸야 해. 공룡 엄청 좋아하거든',
  summary: '공룡 좋아하는 아들 소풍',
  people: '3명',
  conditions: {
    date: { date: '2026-12-26', timeSlot: '저녁' },
    place: '집',
    budget: '3만원 이하',
    dishes: ['김밥', '유부초밥'],
    exclude: { ingredients: ['땅콩'], cookTime: '상관없어요' },
  },
};
