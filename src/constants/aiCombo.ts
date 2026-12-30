import type { AutoSaveStatus } from '@/lib/autoSaver';

export const COMBO_EDIT_COPY = {
  saveToMyCombos: '내 조합에 저장',
  savedToMyCombos: '저장됨',
  editTitle: '조합 이름 수정',
  titleInput: '조합 이름',
  saveTitle: '저장',
  currentPrice: '지금 조합',
  budget: '조합 금액',
  mainDish: '메인 요리',
  snacks: '음료와 간식',
  pantryExcluded: '조미료 보관함에 있어서 뺐어요',
  addIngredient: '재료 추가하기',
  addProduct: '상품 추가하기',
  swap: '바꾸기',
  remove: '빼기',
  restore: '다시 담기',
  addToCart: '장바구니 담기',
  buyNow: '바로 구매',
  loadError: '조합을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const COMBO_WARNING_COPY = {
  allergy: '알레르기',
  cannotEat: '못 먹는 재료',
} as const;

export const COMBO_SHEET_COPY = {
  swapTitle: '상품 바꾸기',
  current: '지금 담긴 상품',
  sameCategory: (category: string) =>
    category ? `같은 ${category}${withRo(category)} 바꿔요` : '같은 종류로 바꿔요',
  sort: { popular: '인기순', price: '낮은 가격순' },
  inCombo: '담긴 상품',
  selected: '선택됨',
  choose: '이걸로 바꾸기',
  apply: '변경하기',
  noAlternatives: '바꿀 수 있는 상품이 없어요',
  noAlternativesHint: '다른 재료를 추가해 보세요',
  keep: '그대로 두기',
  searchPlaceholder: '상품, 브랜드 검색',
  searchExample: '예: 참치, 계란, 치즈',
  clearSearch: '검색어 지우기',
  add: '담기',
  noResults: '검색 결과가 없어요',
  noResultsHint: '다른 이름으로 찾아보세요',
  loadError: '상품을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const SAVE_STATUS_COPY: Partial<Record<AutoSaveStatus, string>> & {
  idle: string;
  savedToMyCombos: string;
} = {
  idle: '고치면 자동으로 저장돼요',
  saving: '저장 중',
  saved: '자동 저장됨',
  savedToMyCombos: '내 조합에 반영됨',
  error: '저장 실패, 다시 시도',
  offline: '연결되면 저장돼요',
};

export const COMBO_LEAVE_COPY = {
  title: '아직 저장하지 못했어요',
  description: '지금 나가면 바꾼 내용이 사라져요',
  stay: '계속 편집',
  leave: '나가기',
} as const;

export const COMBO_TOAST_COPY = {
  savedToMyCombos: '내 조합에 저장했어요',
  viewMyCombos: '보기',
  conflict: '최신 내용으로 불러왔어요',
  conflictReloadFailed: '최신 내용을 불러오지 못했어요',
  saveBeforeLeave: '저장하지 못했어요. 연결을 확인하고 다시 시도해 주세요',
  swapAllergen: '바꾸기',
  alreadyInCombo: '이미 담긴 상품이에요',
  added: (product: string) => `${product}${eulReul(product)} 담았어요`,
  allergy: (product: string, allergen: string) =>
    `${product}에 ${allergen}${josa(allergen)} 들어 있어요`,
} as const;

function josa(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return '이(가)';
  return code % 28 === 0 ? '가' : '이';
}

function finalConsonant(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return null;
  return code % 28;
}

function withRo(word: string) {
  const final = finalConsonant(word);
  return final === null || final === 0 || final === 8 ? '로' : '으로';
}

function eulReul(word: string) {
  const final = finalConsonant(word);
  if (final === null) return '을(를)';
  return final === 0 ? '를' : '을';
}
