export type ConditionKind = 'date' | 'place' | 'budget' | 'dishes' | 'exclude';

export const TIME_SLOTS = ['아침', '점심', '저녁', '밤', '상관없어요'] as const;
export const PLACE_PRESETS = ['집', '공원', '캠핑장', '회사', '학교'] as const;
export const BUDGET_PRESETS = ['2만원 이하', '3만원 이하', '5만원 이하', '상관없어요'] as const;
export const COOK_TIMES = ['상관없어요', '30분 이내', '1시간 이내'] as const;
export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export const ANY_OPTION = '상관없어요';

export const CONDITION_CONFIRM_COPY = {
  title: '이렇게 이해했어요',
  description: '맞으면 이벤트 카드를 만들게요',
  situation: '상황',
  people: '인원',
  conditions: '말씀하신 조건',
  hint: '칩을 누르면 고칠 수 있고 ×로 지울 수 있어요',
  retry: '다시 말하기',
  back: '이전',
  confirm: '확인',
};

export const PEOPLE_RANGE = { min: 1, max: 20 } as const;

export const isPeopleInRange = (count: number) =>
  Number.isInteger(count) && count >= PEOPLE_RANGE.min && count <= PEOPLE_RANGE.max;

export const clampPeople = (count: number) =>
  Math.min(PEOPLE_RANGE.max, Math.max(PEOPLE_RANGE.min, Math.round(count)));

export const peopleLabel = (count: number) => `${count}명`;

export const PEOPLE_ASK_COPY = {
  title: '몇 명이 먹나요?',
  description: '말씀 안 하셔서 우리 집 인원 수 기준으로 채웠어요',
  saveDefault: '다음에도 이 인원으로 추천받기',
  decrease: '인원 줄이기',
  increase: '인원 늘리기',
  retry: '다시 말하기',
  next: '다음',
};

export const CONFIRM_BACKGROUND_COPY = {
  title: '정리하고 있어요',
  hint: '보통 3초 안에 끝나요',
  close: '닫기',
};

export const CONDITION_EDIT_COPY: Record<ConditionKind, { title: string }> = {
  date: { title: '언제 먹나요?' },
  place: { title: '어디서 먹나요?' },
  budget: { title: '예산이 얼마인가요?' },
  dishes: { title: '꼭 넣고 싶은 요리' },
  exclude: { title: '빼야 할 게 있나요?' },
};

export const CONDITION_EDIT_LABELS = {
  apply: '적용',
  timeSlot: '시간대',
  placePresets: '자주 고르는 장소',
  budgetPresets: '자주 쓰는 금액대',
  directInput: '직접 입력',
  placePlaceholder: '예) 한강공원 피크닉장',
  budgetPlaceholder: '금액 입력',
  budgetUnit: '원',
  budgetHint: '조합을 만든 뒤에도 슬라이더로 구성을 바꿀 수 있어요',
  requestedDishes: '말씀하신 요리',
  dishPlaceholder: '요리 이름 추가하기',
  excludeIngredients: '못 먹는 재료',
  ingredientPlaceholder: '재료 이름',
  addIngredient: '추가',
  cookTime: '조리 시간',
};
