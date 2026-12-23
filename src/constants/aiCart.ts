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

export type AnswerErrorKind = 'failed' | 'repeated' | 'missing';

export const ANSWER_ERROR_COPY: Record<
  AnswerErrorKind,
  { title: string; lines: string[]; action: string }
> = {
  failed: {
    title: '답을 만들지 못했어요',
    lines: ['연결이 잠시 불안정했어요', '말씀하신 내용은 그대로 남아 있어요'],
    action: '다시 시도',
  },
  repeated: {
    title: '연속 3회 실패했어요',
    lines: ['연결이 계속 불안정했어요', '잠시 후 다시 시도해 주세요'],
    action: '다시 입력',
  },
  missing: {
    title: '입력이 부족해요',
    lines: [
      '어떤 상황을 위해 생성하려 하는지',
      '정보가 부족해서 카드를 생성하기 어려워요',
      '',
      '다시 시도해 주세요',
    ],
    action: '다시 말하기',
  },
};

export type LeaveStage = 'listening' | 'thinking' | 'answering';

export const LEAVE_CONFIRM_COPY: Record<LeaveStage, { description: string; stay: string }> = {
  listening: {
    description: '지금 나가면 말한 내용이 사라져요\n조금만 더 이야기해 주실래요?',
    stay: '계속할게요',
  },
  thinking: {
    description: '지금 나가면 정리하던 내용이 사라져요\n조금만 더 기다려 주실래요?',
    stay: '기다릴게요',
  },
  answering: {
    description: '지금 나가면 만들던 상황 카드가 사라져요\n조금만 더 기다려 주실래요?',
    stay: '기다릴게요',
  },
};
