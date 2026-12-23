export type CookMode = 'COOK' | 'READY';

export const COOK_MODES: { value: CookMode; label: string; guide: string }[] = [
  {
    value: 'COOK',
    label: '요리',
    guide: '고기, 해산물, 채소 같은 재료에 음료와 간식까지 함께 담아요',
  },
  { value: 'READY', label: '조리', guide: '밀키트, 반찬, 델리에 음료와 간식까지 함께 담아요' },
];

export const SITUATION_EXAMPLES = [
  '토요일에 아들 소풍 도시락 싸야 해',
  '금요일 저녁 4명 홈파티 안주',
];

// TODO: 인기 조합 API 확정 후 서버 데이터로 교체, 썸네일 이미지는 별도 커밋에서 추가
export const POPULAR_COMBOS: { id: string; title: string; likes: number; image?: string }[] = [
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
