import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import SearchIcon from '@/assets/onboarding/icon-search.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import BottomSheet from '@/components/BottomSheet';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import { COMBO_SHEET_COPY as COPY } from '@/constants/aiCombo';
import { queryKeys } from '@/lib';
import { type ComboCandidate, searchProducts } from '@/services/comboService';
import CandidateItem from './CandidateItem';
import * as S from './ComboSheet.styles';

const SEARCH_DELAY_MS = 300;

interface AddSheetProps {
  comboId: string;
  sectionId: string;
  open: boolean;
  title: string;
  addedIds: string[];
  onOpenChange: (open: boolean) => void;
  onAdd: (candidate: ComboCandidate) => void;
}

export default function AddSheet({
  comboId,
  sectionId,
  open,
  title,
  addedIds,
  onOpenChange,
  onAdd,
}: AddSheetProps) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setInput('');
      setQuery('');
    }
  }

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(input.trim()), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [input]);

  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.combos.search(comboId, sectionId, query),
    queryFn: () => searchProducts(query, { comboId, sectionId }),
    enabled: open && query.length > 0,
    placeholderData: keepPreviousData,
  });

  const searching = query.length > 0;
  const results = searching ? data : undefined;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title} flush>
      <S.Body>
        <S.Search>
          <S.SearchBar>
            <SearchIcon aria-hidden />
            <S.SearchInput
              ref={inputRef}
              type="search"
              value={input}
              placeholder={COPY.searchPlaceholder}
              aria-label={COPY.searchPlaceholder}
              enterKeyHint="search"
              onChange={(event) => setInput(event.target.value)}
            />
            {input && (
              <S.ClearButton
                type="button"
                aria-label={COPY.clearSearch}
                onClick={() => {
                  setInput('');
                  inputRef.current?.focus();
                }}
              >
                <CloseIcon aria-hidden />
              </S.ClearButton>
            )}
          </S.SearchBar>
          {!searching && <S.Hint>{COPY.searchExample}</S.Hint>}
        </S.Search>

        {searching && (
          <S.Results>
            {isError ? (
              <EmptyState
                size="page"
                pose="surprised"
                title={COPY.loadError}
                action={{ label: COPY.retry, onClick: () => void refetch() }}
              />
            ) : !results ? (
              <S.Candidates>
                {[0, 1, 2].map((index) => (
                  <li key={index}>
                    <Skeleton shape="box" width="100%" height="4.5rem" />
                  </li>
                ))}
              </S.Candidates>
            ) : results.length === 0 && !isFetching ? (
              <EmptyState
                size="page"
                pose="detective"
                title={COPY.noResults}
                description={COPY.noResultsHint}
              />
            ) : (
              <S.Candidates>
                {results.map((candidate) => {
                  const added = addedIds.includes(candidate.productId);
                  return (
                    <CandidateItem
                      key={candidate.productId}
                      candidate={candidate}
                      state={added ? 'current' : 'idle'}
                      label={added ? COPY.inCombo : COPY.add}
                      onClick={() => onAdd(candidate)}
                    />
                  );
                })}
              </S.Candidates>
            )}
          </S.Results>
        )}
      </S.Body>
    </BottomSheet>
  );
}
