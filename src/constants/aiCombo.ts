import type { AutoSaveStatus } from '@/lib/autoSaver';

export const COMBO_EDIT_COPY = {
  back: '뒤로 가기',
  saveToMyCombos: '내 조합에 저장',
  savedToMyCombos: '저장됨',
  editTitle: '조합 이름 수정',
  titleInput: '조합 이름',
  currentPrice: '지금 조합',
  budget: '조합 금액',
  mainDish: '메인 요리',
  snacks: '음료와 간식',
  pantryExcluded: '조미료 보관함에 있어서 뺐어요',
  addIngredient: '재료 추가하기',
  addProduct: '상품 추가하기',
  swap: '바꾸기',
  remove: '빼기',
  addToCart: '장바구니 담기',
  buyNow: '바로 구매',
  loadError: '조합을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const SAVE_STATUS_COPY: Partial<Record<AutoSaveStatus, string>> = {
  saving: '저장 중',
  saved: '임시 저장됨',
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
  allergy: (product: string, allergen: string) =>
    `${product}에 ${allergen}${josa(allergen)} 들어 있어요`,
} as const;

function josa(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return '이(가)';
  return code % 28 === 0 ? '가' : '이';
}
