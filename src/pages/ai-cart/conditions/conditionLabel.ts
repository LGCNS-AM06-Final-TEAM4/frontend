import { ANY_OPTION, type ConditionKind, WEEKDAYS } from '@/constants/aiCartConditions';
import type { SituationConditions } from './types';

export const parseDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const toDateValue = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, '0')))
    .join('-');

export const CONDITION_ORDER: ConditionKind[] = ['date', 'place', 'budget', 'dishes', 'exclude'];

export function conditionLabel(kind: ConditionKind, conditions: SituationConditions) {
  switch (kind) {
    case 'date': {
      if (!conditions.date) return null;
      const date = parseDate(conditions.date.date);
      const slot = conditions.date.timeSlot === ANY_OPTION ? '' : ` ${conditions.date.timeSlot}`;
      return `${date.getMonth() + 1}/${date.getDate()} ${WEEKDAYS[date.getDay()]}${slot}`;
    }
    case 'place':
      return conditions.place || null;
    case 'budget':
      return conditions.budget || null;
    case 'dishes':
      return conditions.dishes?.length ? conditions.dishes.join(', ') : null;
    case 'exclude': {
      if (!conditions.exclude) return null;
      const { ingredients, cookTime } = conditions.exclude;
      const parts = [
        ingredients.length ? `${ingredients.join(', ')} 빼기` : '',
        cookTime === ANY_OPTION ? '' : cookTime,
      ].filter(Boolean);
      return parts.length ? parts.join(', ') : null;
    }
  }
}
