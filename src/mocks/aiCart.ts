import sampleKimbap from '@/assets/images/home/sample-kimbap.webp';
import sampleKit from '@/assets/images/home/sample-kit.webp';
import sampleParty from '@/assets/images/home/sample-party.webp';
import type { PopularCombo } from '@/services/aiCartService';
import type { ConceptCard } from '@/services/aiEventService';

// TODO: 인기 조합 API 확정 후 서버 데이터로 교체, 썸네일 이미지는 별도 커밋에서 추가
export const MOCK_POPULAR_COMBOS: PopularCombo[] = [
  { id: 'christmas-party', title: '크리스마스 홈파티', likes: 312 },
  { id: 'mini-gimbap', title: '꼬마김밥 소풍', likes: 204 },
  { id: 'dino-lunchbox', title: '공룡 덕후 도시락', likes: 187 },
  { id: 'year-end-snack', title: '송년회 간식', likes: 96 },
  { id: 'camping-bbq', title: '주말 캠핑 바비큐', likes: 88 },
  { id: 'diet-week', title: '일주일 다이어트 식단', likes: 75 },
  { id: 'movie-night', title: '영화 보는 밤 야식', likes: 64 },
  { id: 'baby-food', title: '아기 이유식 재료', likes: 52 },
  { id: 'new-year-table', title: '설날 차례상', likes: 41 },
  { id: 'brunch', title: '홈카페 브런치', likes: 33 },
];

// TODO: combination-service 컨셉 추천 API(FN-CMB-014) 나오면 교체
export const MOCK_CONCEPT_CARDS: ConceptCard[] = [
  { id: 'dino-picnic', title: '공룡 탐험 소풍', pick: 'dudu', image: sampleKimbap },
  { id: 'season-picnic', title: '겨울 방학 공룡 소풍', pick: 'season', image: sampleParty },
  { id: 'mini-gimbap', title: '꼬마김밥 소풍', pick: 'custom', image: sampleKimbap },
  { id: 'sandwich-picnic', title: '샌드위치 피크닉', pick: 'classic', image: sampleKit },
];
