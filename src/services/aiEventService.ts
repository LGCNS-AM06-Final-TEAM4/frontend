import { MOCK_CONCEPT_CARDS } from '@/mocks/aiCart';

export type ConceptPick = 'dudu' | 'season' | 'custom' | 'classic';

export interface ConceptCard {
  id: string;
  title: string;
  pick: ConceptPick;
  image?: string;
}

export interface ResumableCombo {
  comboId: string;
  title: string;
}

const RESUMABLE_COMBO_KEY = 'yorijori:resumable-combo';

// TODO: combination-service 컨셉 추천 API(FN-CMB-014) 나오면 api.get으로 교체
export const getConceptCards = async (): Promise<ConceptCard[]> => MOCK_CONCEPT_CARDS;

// TODO: 조합 편집(2.9.15) 임시 저장과 연결
export const getResumableCombo = (): ResumableCombo | null => {
  try {
    const raw = localStorage.getItem(RESUMABLE_COMBO_KEY);
    return raw ? (JSON.parse(raw) as ResumableCombo) : null;
  } catch {
    return null;
  }
};

export const clearResumableCombo = () => {
  try {
    localStorage.removeItem(RESUMABLE_COMBO_KEY);
  } catch {
    /* 저장소를 못 쓰면 지울 것도 없음 */
  }
};
