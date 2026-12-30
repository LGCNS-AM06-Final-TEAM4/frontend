import { COOKING_FREQUENCIES, HOUSEHOLD_SIZES } from '@/constants/onboarding';

export const MAX_CUSTOM_ALLERGY = 30;
export const HOUSEHOLD_LABELS = Object.fromEntries(HOUSEHOLD_SIZES.map((i) => [i.value, i.label]));
export const COOKING_LABELS = Object.fromEntries(
  COOKING_FREQUENCIES.map((i) => [i.value, i.label]),
);
export const TASTE_ERR = {
  CONFLICT: 'VERSION_CONFLICT',
  STALE: 'STALE_EPOCH',
  IN_PROGRESS: 'COMMAND_IN_PROGRESS',
  UNKNOWN_RESULT: 'SAVE_RESULT_UNKNOWN',
  BLOCKED: 'ACCOUNT_BLOCKED',
} as const;

export const TASTE_ERR_MSG: Record<string, string> = {
  [TASTE_ERR.IN_PROGRESS]: '이전 요청을 처리하고 있어요. 잠시 후 다시 시도해 주세요',
  [TASTE_ERR.UNKNOWN_RESULT]: '요청 결과를 확인하지 못했어요. 다시 시도해 주세요',
  [TASTE_ERR.BLOCKED]: '이용이 제한된 계정이에요',
};

export const TASTE_COPY = {
  title: '취향 관리',
  heroTitle: (name: string | null) => (name ? `${name}님의 취향` : '내 취향'),
  heroSub: '추천 상품을 골라주는 기준이에요',
  basicInfo: '기본 정보',
  dislikes: '가리는 재료',
  household: '우리 집 인원',
  cooking: '요리 빈도',
  unset: '미설정',
  allergy: '알레르기',
  cannotEat: '못 먹는 재료',
  excludeDesc: '홈 추천에서 제외하고, AI 조합에선 미리 알려드려요',
  allergyEmpty: '알레르기가 없어요',
  cannotEatEmpty: '선택한 재료가 없어요',
  swipeTag: '스와이프',
  editAria: (s: string) => `${s} 수정`,
  note: '바꾼 취향은 다음 추천부터 반영돼요',
  resetBtn: '내 취향 초기화',
  resetHelper: '스와이프로 쌓인 취향만 삭제돼요',
  resetTitle: '취향을 초기화할까요?',
  resetDesc: '쌓인 취향은 되돌릴 수 없어요\n알레르기 설정은 그대로예요',
  cancel: '취소',
  resetOk: '초기화',
  save: '저장하기',
  householdDesc: '장보기 양을 이 기준으로 맞춰드려요',
  cookingDesc: '자주 하면 원재료, 아니면 밀키트를 먼저 보여드려요',
  allergyDesc: '들어간 상품은 아예 보여주지 않아요',
  cannotEatDesc: '못 먹는 재료는 추천되지 않아요!',
  searchPh: '식품명을 검색해 주세요',
  searchAria: '알레르기 식품명 검색',
  clearSearch: '검색어 지우기',
  noResults: '찾는 식품이 없어요',
  noResultsHint: '아래에 직접 입력해서 추가해 주세요',
  moreOpen: (n: number) => `다른 식품 더 보기 (${n})`,
  moreClose: '다른 식품 접기',
  customLabel: '찾는 식품이 없나요?',
  customPh: '기타 알레르기 직접 입력',
  add: '추가',
  dupToast: '이미 선택한 식품이에요',
  swipeHint: '스와이프로 제외한 재료는 취향 초기화로 지울 수 있어요',
  savedToast: '취향을 저장했어요',
  resetToast: '내 취향을 초기화했어요',
  conflictToast: '다른 곳에서 먼저 바뀌었어요. 최신 정보를 불러왔어요',
  saveFail: '저장하지 못했어요. 다시 시도해 주세요',
  resetFail: '초기화하지 못했어요. 다시 시도해 주세요',
  loadErrTitle: '취향 정보를 불러오지 못했어요',
  allergenErrTitle: '알레르기 목록을 불러오지 못했어요',
  dislikeErrTitle: '재료 목록을 불러오지 못했어요',
  loadErrDesc: '잠시 후 다시 시도해 주세요',
  retry: '다시 시도',
} as const;
