import type { ComboCandidate } from '@/services/comboService';
import * as S from './CandidateItem.styles';
import { formatPrice } from './formatPrice';

export type CandidateState = 'current' | 'selected' | 'idle';

interface CandidateItemProps {
  candidate: ComboCandidate;
  state: CandidateState;
  label: string;
  onClick: () => void;
}

// TODO: 담당자 상품 카드 컴포넌트가 머지되면 S-09 Card/SwapProduct 카드로 교체
export default function CandidateItem({ candidate, state, label, onClick }: CandidateItemProps) {
  return (
    <S.Item $selected={state === 'selected'}>
      <S.Text>
        <S.Name>{candidate.name}</S.Name>
        <S.Price>{formatPrice(candidate.price)}</S.Price>
      </S.Text>
      <S.Action
        type="button"
        $state={state}
        disabled={state === 'current'}
        aria-pressed={state === 'current' ? undefined : state === 'selected'}
        onClick={onClick}
      >
        {label}
      </S.Action>
    </S.Item>
  );
}
