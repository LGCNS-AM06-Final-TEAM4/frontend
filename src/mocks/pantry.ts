import type { PantryItem } from '@/services/pantryService';

const item = (id: string, name: string, category: PantryItem['category'], owned: boolean) => ({
  id,
  name,
  category,
  owned,
});

// TODO: 조미료 보관함 API 확정 후 서버 데이터로 교체
export const MOCK_PANTRY: PantryItem[] = [
  item('salt', '소금', 'basic', true),
  item('sugar', '설탕', 'basic', true),
  item('soy-sauce', '간장', 'basic', true),
  item('cooking-oil', '식용유', 'basic', true),
  item('sesame-oil', '참기름', 'basic', true),
  item('pepper', '후추', 'basic', false),
  item('vinegar', '식초', 'basic', false),
  item('perilla-oil', '들기름', 'basic', false),
  item('soup-soy-sauce', '국간장', 'basic', false),
  item('mirin', '맛술', 'basic', false),
  item('starch-syrup', '물엿', 'basic', false),
  item('oligosaccharide', '올리고당', 'basic', false),
  item('gochujang', '고추장', 'paste', true),
  item('doenjang', '된장', 'paste', true),
  item('ssamjang', '쌈장', 'paste', false),
  item('chunjang', '춘장', 'paste', false),
  item('red-pepper-powder', '고춧가루', 'powder', true),
  item('sesame', '참깨', 'powder', false),
  item('ketchup', '케첩', 'powder', false),
  item('mayonnaise', '마요네즈', 'powder', false),
  item('oyster-sauce', '굴소스', 'powder', false),
  item('perilla-powder', '들깨가루', 'powder', false),
  item('curry-powder', '카레가루', 'powder', false),
  item('starch', '전분', 'powder', false),
  item('mustard', '머스타드', 'powder', false),
];

// TODO: 조미료 검색 API 확정 후 서버 데이터로 교체
export const MOCK_PANTRY_CATALOG: Omit<PantryItem, 'owned'>[] = MOCK_PANTRY.map(
  ({ id, name, category }) => ({ id, name, category }),
);
