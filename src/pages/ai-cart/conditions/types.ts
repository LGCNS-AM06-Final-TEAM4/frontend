import type { COOK_TIMES, TIME_SLOTS } from '@/constants/aiCartConditions';

export type TimeSlot = (typeof TIME_SLOTS)[number];
export type CookTime = (typeof COOK_TIMES)[number];

export interface SituationConditions {
  date?: { date?: string; timeSlot: TimeSlot };
  place?: string;
  budget?: string;
  dishes?: string[];
  exclude?: { ingredients: string[]; cookTime: CookTime };
}

export interface SituationSummary {
  text: string;
  summary: string;
  people?: number;
  conditions?: SituationConditions;
}
