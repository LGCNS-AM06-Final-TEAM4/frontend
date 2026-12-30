import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import BottomSheet from '@/components/BottomSheet';
import Button from '@/components/Button';
import Chip from '@/components/Chip';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import { COMBO_SHEET_COPY as COPY } from '@/constants/aiCombo';
import { queryKeys } from '@/lib';
import {
  type AlternativeSort,
  type ComboCandidate,
  type ComboProduct,
  getAlternatives,
} from '@/services/comboService';
import CandidateItem from './CandidateItem';
import { formatPrice } from './formatPrice';
import * as S from './ComboSheet.styles';

const SORTS: AlternativeSort[] = ['popular', 'price'];

interface SwapSheetProps {
  comboId: string;
  open: boolean;
  item: ComboProduct | null;
  takenIds: string[];
  onOpenChange: (open: boolean) => void;
  onSwap: (candidate: ComboCandidate) => void;
}

export default function SwapSheet({
  comboId,
  open,
  item,
  takenIds,
  onOpenChange,
  onSwap,
}: SwapSheetProps) {
  const [sort, setSort] = useState<AlternativeSort>('popular');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const productId = item?.productId ?? '';
  const itemId = item?.id ?? '';

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.combos.alternatives(comboId, itemId, sort),
    queryFn: () => getAlternatives({ comboId, itemId, productId }, sort),
    enabled: !!item,
  });

  const others = data?.items.filter((candidate) => !takenIds.includes(candidate.productId)) ?? [];
  const selected = others.find((candidate) => candidate.productId === selectedId);
  const empty = !!data && others.length === 0;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={COPY.swapTitle} flush>
      {item && (
        <S.Body>
          <S.Current>
            <S.CurrentThumb>{item.image && <img src={item.image} alt="" />}</S.CurrentThumb>
            <S.CurrentText>
              <S.CurrentLabel>{COPY.current}</S.CurrentLabel>
              <S.CurrentName>{item.name}</S.CurrentName>
            </S.CurrentText>
            <S.CurrentPrice>{formatPrice(item.price)}</S.CurrentPrice>
          </S.Current>

          {isError ? (
            <EmptyState
              size="page"
              pose="surprised"
              title={COPY.loadError}
              action={{ label: COPY.retry, onClick: () => void refetch() }}
            />
          ) : empty ? (
            <EmptyState
              size="page"
              pose="detective"
              title={COPY.noAlternatives}
              description={COPY.noAlternativesHint}
            />
          ) : (
            <>
              <S.Divider />
              <S.SectionTitle>{data ? COPY.sameCategory(data.category) : ' '}</S.SectionTitle>
              <S.Sorts>
                {SORTS.map((value) => (
                  <Chip
                    key={value}
                    state={sort === value ? 'selected' : 'default'}
                    onClick={() => setSort(value)}
                  >
                    {COPY.sort[value]}
                  </Chip>
                ))}
              </S.Sorts>
              <S.Candidates>
                {isPending
                  ? [0, 1, 2].map((index) => (
                      <li key={index}>
                        <Skeleton shape="box" width="100%" height="4.5rem" />
                      </li>
                    ))
                  : data.items.map((candidate) => {
                      const current = takenIds.includes(candidate.productId);
                      const isSelected = candidate.productId === selectedId;
                      return (
                        <CandidateItem
                          key={candidate.productId}
                          candidate={candidate}
                          state={current ? 'current' : isSelected ? 'selected' : 'idle'}
                          label={current ? COPY.inCombo : isSelected ? COPY.selected : COPY.choose}
                          onClick={() => setSelectedId(isSelected ? null : candidate.productId)}
                        />
                      );
                    })}
              </S.Candidates>
            </>
          )}

          <S.Footer>
            {empty ? (
              <Button variant="secondary" fullWidth onClick={() => onOpenChange(false)}>
                {COPY.keep}
              </Button>
            ) : (
              <Button fullWidth disabled={!selected} onClick={() => selected && onSwap(selected)}>
                {COPY.apply}
              </Button>
            )}
          </S.Footer>
        </S.Body>
      )}
    </BottomSheet>
  );
}
