import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import CloseIcon from '@/assets/icons/close.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import TextButton from '@/components/TextButton';
import { ROUTES } from '@/constants/routes';
import {
  AUTOCOMPLETE_DELAY_MS,
  DEFAULT_SEARCH_SORT,
  SEARCH_COPY,
  SEARCH_ERROR_CODE,
  SEARCH_TOAST_COPY,
} from '@/constants/search';
import { ApiError, queryKeys } from '@/lib';
import {
  deleteRecentKeyword,
  recordSearchSelection,
  searchQueries,
} from '@/services/searchService';
import { toast } from '@/stores/useToastStore';
import SearchBarHeader from './components/SearchBarHeader';
import * as S from './Search.styles';

export default function Search() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  const [input, setInput] = useState(query);
  const prevQueryRef = useRef(query);
  const pendingQueryRef = useRef<string | null>(null);
  const keyword = input.trim();

  // 주소에 남겨 두어야 결과나 상세에서 돌아왔을 때 입력하던 추천이 그대로 보임
  useEffect(() => {
    // URL query가 실제로 커밋된 렌더에서만 외부 내비게이션(뒤로가기 등)인지 판별
    if (query !== prevQueryRef.current) {
      prevQueryRef.current = query;
      const isSelfSync = pendingQueryRef.current === query;
      pendingQueryRef.current = null;
      if (!isSelfSync) {
        setInput(query);
        return;
      }
    }
    if (keyword === query) return;
    const syncQuery = () => {
      pendingQueryRef.current = keyword;
      setParams(
        (prev) => {
          if (keyword) prev.set('q', keyword);
          else prev.delete('q');
          return prev;
        },
        { replace: true },
      );
    };
    // 비운 뒤 바로 다시 입력할 때 이전 추천이 남지 않게 곧바로 지움
    if (!keyword) {
      syncQuery();
      return;
    }
    const timer = window.setTimeout(syncQuery, AUTOCOMPLETE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [keyword, query, setParams]);

  const startSearch = (value: string) => {
    const next = value.trim();
    if (!next) return;
    // 직접 검색하면 이전에 받아 둔 결과를 쓰지 않고 첫 페이지부터 새로 받음
    qc.removeQueries({
      queryKey: queryKeys.search.results({ keyword: next, sort: DEFAULT_SEARCH_SORT }),
    });
    window.scrollTo(0, 0);
    navigate(`${ROUTES.SEARCH_RESULT}?q=${encodeURIComponent(next)}`, {
      state: { recordKeyword: true },
    });
  };

  return (
    <>
      <SearchBarHeader
        mode="edit"
        keyword={input}
        onChange={setInput}
        onSubmit={() => startSearch(input)}
      />
      <S.Content>
        {query ? (
          <Suggestions keyword={query} onSearch={startSearch} />
        ) : (
          <SearchHome onSearch={startSearch} />
        )}
      </S.Content>
    </>
  );
}

interface KeywordProps {
  keyword: string;
  onSearch: (keyword: string) => void;
}

function KeywordRow({ keyword, onSearch }: KeywordProps) {
  return (
    <S.KeywordRow type="button" onClick={() => onSearch(keyword)}>
      <S.Lead>
        <SearchIcon aria-hidden />
      </S.Lead>
      <S.RowText>
        <span>{keyword}</span>
      </S.RowText>
    </S.KeywordRow>
  );
}

function SearchHome({ onSearch }: Pick<KeywordProps, 'onSearch'>) {
  const qc = useQueryClient();
  const recent = useQuery(searchQueries.recentKeywords());
  const popular = useQuery(searchQueries.popular());
  const deleteMutationKey = [...queryKeys.search.recentKeywords(), 'delete'] as const;
  const remove = useMutation({
    mutationKey: deleteMutationKey,
    mutationFn: deleteRecentKeyword,
    // 새 ETag를 받을 때까지 기다려야 이어서 지울 때 버전이 어긋나지 않음
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.search.recentKeywords() }),
  });

  // 재조회가 끝나기 전에는 가진 ETag가 옛 값일 수 있어 삭제를 막음
  const deleteBlocked = remove.isPending || recent.isFetching;

  const onDelete = (keyword: string, etag: string | null) => {
    // 리렌더 전 연속 클릭으로 옛 ETag 중복 삭제가 나가지 않게 동기 검사
    if (deleteBlocked || qc.isMutating({ mutationKey: deleteMutationKey }) > 0) return;
    remove.mutate(
      { keyword, etag },
      {
        onError: (error) => {
          const alreadyGone =
            error instanceof ApiError &&
            (error.status === 404 || error.code === SEARCH_ERROR_CODE.KEYWORD_NOT_FOUND);
          if (!alreadyGone) toast(SEARCH_TOAST_COPY.deleteFailed, { type: 'danger' });
        },
      },
    );
  };

  // 최근 검색이 나중에 끼어들어 인기 상품을 밀어내지 않게 함께 보여 줌
  if (recent.isPending) return null;

  return (
    <>
      {!recent.data && (
        <section>
          <S.SectionTitle>{SEARCH_COPY.recent}</S.SectionTitle>
          <TextButton onClick={() => void recent.refetch()}>{SEARCH_COPY.recentError}</TextButton>
        </section>
      )}
      {recent.data && recent.data.items.length > 0 && (
        <section>
          <S.SectionTitle>{SEARCH_COPY.recent}</S.SectionTitle>
          <S.List>
            {recent.data.items.map(({ keyword }) => (
              <S.RecentItem key={keyword}>
                <KeywordRow keyword={keyword} onSearch={onSearch} />
                <S.DeleteButton
                  size="M"
                  aria-label={SEARCH_COPY.deleteRecent(keyword)}
                  disabled={deleteBlocked}
                  onClick={() => onDelete(keyword, recent.data.etag)}
                >
                  <CloseIcon aria-hidden />
                </S.DeleteButton>
              </S.RecentItem>
            ))}
          </S.List>
        </section>
      )}
      {popular.data && popular.data.items.length > 0 && (
        <section>
          <S.SectionTitle>{SEARCH_COPY.popular}</S.SectionTitle>
          <S.List>
            {popular.data.items.map(({ rank, productId, name, thumbnailUrl }) => (
              <li key={productId}>
                <S.PopularRow type="button" onClick={() => onSearch(name)}>
                  <S.Rank>{rank}</S.Rank>
                  <S.Thumb>{thumbnailUrl && <img src={thumbnailUrl} alt="" />}</S.Thumb>
                  <S.RowText>
                    <span>{name}</span>
                  </S.RowText>
                </S.PopularRow>
              </li>
            ))}
          </S.List>
        </section>
      )}
    </>
  );
}

function Suggestions({ keyword, onSearch }: KeywordProps) {
  const { data, isPlaceholderData } = useQuery({
    ...searchQueries.autocomplete(keyword),
    enabled: keyword.length > 0,
    placeholderData: keepPreviousData,
  });
  if (!data) return null;

  return (
    <S.List aria-label={SEARCH_COPY.suggestions}>
      {data.keywords.map((text) => (
        <li key={`keyword-${text}`}>
          <KeywordRow keyword={text} onSearch={onSearch} />
        </li>
      ))}
      {data.products.map(({ productId, name, imageUrl, discountPrice }) => (
        <li key={`product-${productId}`}>
          <S.ProductRow
            to={`/product/${encodeURIComponent(productId)}`}
            onClick={() => {
              // 이전 검색어 추천이 잠깐 남아 있을 때는 구 토큰으로 선택 기록을 보내지 않음
              if (!isPlaceholderData) recordSearchSelection(data, productId, 'AUTOCOMPLETE');
            }}
          >
            <S.Thumb>{imageUrl && <img src={imageUrl} alt="" />}</S.Thumb>
            <S.RowText>
              <span>{name}</span>
              {discountPrice !== null && <small>{discountPrice.toLocaleString('ko-KR')}원</small>}
            </S.RowText>
          </S.ProductRow>
        </li>
      ))}
    </S.List>
  );
}
