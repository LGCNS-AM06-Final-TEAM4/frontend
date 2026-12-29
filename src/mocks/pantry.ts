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
