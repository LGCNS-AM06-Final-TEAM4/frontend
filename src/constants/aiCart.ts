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

export const RESUME_COMBO_COPY = {
  title: '만들던 조합이 있어요',
  resume: '이어서 하기',
  close: '닫기',
} as const;
