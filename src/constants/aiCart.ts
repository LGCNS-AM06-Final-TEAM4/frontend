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
