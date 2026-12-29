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
  item('gochujang', '고추장', 'paste', true),
  item('doenjang', '된장', 'paste', true),
  item('ssamjang', '쌈장', 'paste', false),
  item('red-pepper-powder', '고춧가루', 'powder', true),
  item('sesame', '참깨', 'powder', false),
  item('ketchup', '케첩', 'powder', false),
  item('mayonnaise', '마요네즈', 'powder', false),
  item('oyster-sauce', '굴소스', 'powder', false),
];

// TODO: 조미료 검색 API 확정 후 서버 데이터로 교체
export const MOCK_PANTRY_CATALOG: Omit<PantryItem, 'owned'>[] = [
  ...MOCK_PANTRY.map(({ id, name, category }) => ({ id, name, category })),
  { id: 'perilla-oil', name: '들기름', category: 'basic' },
  { id: 'brewed-soy-sauce', name: '양조간장', category: 'basic' },
  { id: 'soup-soy-sauce', name: '국간장', category: 'basic' },
  { id: 'mirin', name: '맛술', category: 'basic' },
  { id: 'starch-syrup', name: '물엿', category: 'basic' },
  { id: 'oligosaccharide', name: '올리고당', category: 'basic' },
  { id: 'chunjang', name: '춘장', category: 'paste' },
  { id: 'cho-gochujang', name: '초고추장', category: 'paste' },
  { id: 'perilla-powder', name: '들깨가루', category: 'powder' },
  { id: 'roasted-perilla', name: '볶음 들깨', category: 'powder' },
  { id: 'curry-powder', name: '카레가루', category: 'powder' },
  { id: 'starch', name: '전분', category: 'powder' },
  { id: 'mustard', name: '머스타드', category: 'powder' },
];
