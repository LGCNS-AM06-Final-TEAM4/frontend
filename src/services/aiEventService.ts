import { api } from '@/lib';
import { MOCK_CONCEPT_CARDS } from '@/mocks/aiCart';
import { USE_COMBO_MOCK } from '@/services/comboService';

export type ConceptPick = 'dudu' | 'season' | 'custom' | 'classic';

export interface ConceptCard {
  id: string;
  title: string;
  pick: ConceptPick;
  image?: string;
}

interface EventCardsResponse {
  cards: {
    eventCardId: string;
    type: 'DUDU_PICK' | 'SEASON' | 'PERSONAL' | 'DEFAULT';
    title: string;
    imageUrl: string | null;
  }[];
}

const PICK_BY_TYPE: Record<EventCardsResponse['cards'][number]['type'], ConceptPick> = {
  DUDU_PICK: 'dudu',
  SEASON: 'season',
  PERSONAL: 'custom',
  DEFAULT: 'classic',
};

export const getConceptCards = async (requestId: string): Promise<ConceptCard[]> => {
  if (USE_COMBO_MOCK) return MOCK_CONCEPT_CARDS;
  const { cards } = await api.get<EventCardsResponse>(
    `/v1/ai-shopping/requests/${requestId}/event-cards`,
  );
  return cards.map(({ eventCardId, type, title, imageUrl }) => ({
    id: eventCardId,
    title,
    pick: PICK_BY_TYPE[type],
    image: imageUrl ?? undefined,
  }));
};
