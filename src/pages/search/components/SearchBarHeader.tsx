import { useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import IconButton from '@/components/IconButton';
import { ROUTES } from '@/constants/routes';
import { SEARCH_COPY, SEARCH_KEYWORD_MAX_LENGTH } from '@/constants/search';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import { hasPreviousHistory } from '@/utils/history';
import * as S from '../Search.styles';

type SearchBarHeaderProps =
  | {
      mode: 'edit';
      keyword: string;
      onChange: (keyword: string) => void;
      onSubmit: () => void;
    }
  | {
      mode: 'result';
      keyword: string;
      resetKey?: string;
      lockHeader?: boolean;
      // 검색바가 숨겨져도 위에 남는 영역
      children?: ReactNode;
    };

export default function SearchBarHeader(props: SearchBarHeaderProps) {
  const { mode, keyword } = props;
  const navigate = useNavigate();
  const barRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resetKey = props.mode === 'result' ? (props.resetKey ?? keyword) : keyword;
  const lockHeader = props.mode === 'result' && !!props.lockHeader;
  const { hidden } = useHideOnScroll(barRef, 'top', resetKey, mode === 'result');
  const [frozenHidden, setFrozenHidden] = useState<boolean | null>(null);
  if (lockHeader && frozenHidden === null) {
    setFrozenHidden(hidden);
  } else if (!lockHeader && frozenHidden !== null) {
    setFrozenHidden(null);
  }
  const headerHidden = frozenHidden ?? hidden;
  const goBack = () =>
    hasPreviousHistory() ? navigate(-1) : navigate(ROUTES.HOME, { replace: true });

  if (mode === 'edit') {
    const { onChange, onSubmit } = props;
    return (
      <S.Header $hidden={false}>
        <S.EditBar
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <S.SearchBar $empty={!keyword}>
            <SearchIcon aria-hidden />
            <S.Input
              ref={inputRef}
              autoFocus
              type="search"
              value={keyword}
              maxLength={SEARCH_KEYWORD_MAX_LENGTH}
              placeholder={SEARCH_COPY.placeholder}
              aria-label={SEARCH_COPY.placeholder}
              autoComplete="off"
              enterKeyHint="search"
              onChange={(event) => onChange(event.target.value)}
            />
            {keyword && (
              <S.ClearButton
                size="M"
                aria-label={SEARCH_COPY.clear}
                onClick={() => {
                  onChange('');
                  inputRef.current?.focus();
                }}
              >
                <CloseIcon aria-hidden />
              </S.ClearButton>
            )}
          </S.SearchBar>
          <S.CancelButton type="button" onClick={goBack}>
            {SEARCH_COPY.cancel}
          </S.CancelButton>
        </S.EditBar>
      </S.Header>
    );
  }

  return (
    <S.Header $hidden={headerHidden}>
      <S.ResultBar ref={barRef}>
        <S.BackSlot>
          <IconButton size="M" aria-label={SEARCH_COPY.back} onClick={goBack}>
            <BackIcon aria-hidden />
          </IconButton>
        </S.BackSlot>
        <S.SearchBar $empty={false}>
          <SearchIcon aria-hidden />
          <S.KeywordButton
            type="button"
            aria-label={SEARCH_COPY.edit(keyword)}
            onClick={() => navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(keyword)}`)}
          >
            {keyword}
          </S.KeywordButton>
          <S.ClearButton
            size="M"
            aria-label={SEARCH_COPY.clear}
            onClick={() => navigate(ROUTES.SEARCH)}
          >
            <CloseIcon aria-hidden />
          </S.ClearButton>
        </S.SearchBar>
      </S.ResultBar>
      {props.children}
    </S.Header>
  );
}
