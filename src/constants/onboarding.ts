export const SHOPPING_TYPES = [
  { value: 'STUDENT', label: '간식 찾는 학생', description: '간식 / 소용량' },
  { value: 'FAMILY', label: '가족 식사 담당', description: '반찬 / 아이 도시락' },
  { value: 'PARTY', label: '모임 / 파티 준비', description: '플래터, 안주, 음료' },
  { value: 'SINGLE', label: '혼자 먹는 1인 가구', description: '1인분 / 밀키트' },
  { value: 'HEALTH', label: '건강 / 다이어트', description: '샐러드, 저당, 고단백' },
] as const;

export const SITUATIONS = [
  { value: 'SOLO', label: '혼밥' },
  { value: 'KIDS_LUNCH', label: '아이 도시락' },
  { value: 'HOME_PARTY', label: '홈파티' },
  { value: 'GATHERING', label: '회식 / 모임' },
  { value: 'LATE_NIGHT', label: '야식' },
  { value: 'DIET', label: '다이어트' },
  { value: 'PICNIC', label: '캠핑 / 소풍' },
] as const;

export const ALLERGEN_OPTIONS = [
  { allergenCode: 'EGG', name: '달걀', isMajor: true },
  { allergenCode: 'MILK', name: '우유', isMajor: true },
  { allergenCode: 'WHEAT', name: '밀', isMajor: true },
  { allergenCode: 'BUCKWHEAT', name: '메밀', isMajor: true },
  { allergenCode: 'SOY', name: '대두', isMajor: true },
  { allergenCode: 'PEANUT', name: '땅콩', isMajor: true },
  { allergenCode: 'WALNUT', name: '호두', isMajor: true },
  { allergenCode: 'PINE_NUT', name: '잣', isMajor: true },
  { allergenCode: 'SHRIMP', name: '새우', isMajor: true },
  { allergenCode: 'CRAB', name: '게', isMajor: false },
  { allergenCode: 'MACKEREL', name: '고등어', isMajor: false },
  { allergenCode: 'PEACH', name: '복숭아', isMajor: false },
  { allergenCode: 'TOMATO', name: '토마토', isMajor: false },
  { allergenCode: 'SESAME', name: '참깨', isMajor: false },
  { allergenCode: 'ALMOND', name: '아몬드', isMajor: false },
  { allergenCode: 'CASHEW', name: '캐슈너트', isMajor: false },
  { allergenCode: 'CHICKEN', name: '닭고기', isMajor: false },
  { allergenCode: 'PORK', name: '돼지고기', isMajor: false },
  { allergenCode: 'BEEF', name: '쇠고기', isMajor: false },
  { allergenCode: 'SQUID', name: '오징어', isMajor: false },
  { allergenCode: 'SHELLFISH', name: '조개류 전체', isMajor: false },
  { allergenCode: 'SULFITE', name: '아황산류', isMajor: false },
] as const;

export const DISLIKED_INGREDIENT_OPTIONS = [
  { semanticId: 'CUCUMBER', name: '오이' },
  { semanticId: 'CILANTRO', name: '고수' },
  { semanticId: 'SPICY', name: '매운 것' },
  { semanticId: 'EGGPLANT', name: '가지' },
  { semanticId: 'MUSHROOM', name: '버섯' },
  { semanticId: 'FISH', name: '생선' },
] as const;

export const DISLIKED_INGREDIENTS: readonly (typeof DISLIKED_INGREDIENT_OPTIONS)[number]['name'][] =
  DISLIKED_INGREDIENT_OPTIONS.map((option) => option.name);

export const HOUSEHOLD_SIZES = [
  { value: 'ONE', label: '1명' },
  { value: 'TWO', label: '2명' },
  { value: 'THREE_FOUR', label: '3~4명' },
  { value: 'FIVE_PLUS', label: '5명 이상' },
] as const;

export const COOKING_FREQUENCIES = [
  { value: 'RARELY', label: '거의 안 해요' },
  { value: 'WEEKLY_1_2', label: '주 1~2번' },
  { value: 'WEEKLY_3_5', label: '주 3~5번' },
  { value: 'DAILY', label: '거의 매일' },
] as const;

export const TASTES = [
  { value: 'KOREAN', label: '한식' },
  { value: 'BUNSIK', label: '분식' },
  { value: 'CONVENIENCE', label: '만두 / 간편식' },
  { value: 'PARTY', label: '파티 / 홈파티' },
  { value: 'DESSERT', label: '간식 / 디저트' },
  { value: 'LUNCH_BOX', label: '도시락' },
] as const;

export type ShoppingType = (typeof SHOPPING_TYPES)[number]['value'] | (string & {});
export type Situation = (typeof SITUATIONS)[number]['value'] | (string & {});
export type HouseholdSize = (typeof HOUSEHOLD_SIZES)[number]['value'] | (string & {});
export type CookingFrequency = (typeof COOKING_FREQUENCIES)[number]['value'] | (string & {});
export type Taste = (typeof TASTES)[number]['value'] | (string & {});
