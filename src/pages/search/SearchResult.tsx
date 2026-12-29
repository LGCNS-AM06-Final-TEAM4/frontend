import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import CartIcon from '@/assets/icons/cart.svg?react';
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import EmptyState from '@/components/EmptyState';
import SelectMenu from '@/components/SelectMenu';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import { ROUTES } from '@/constants/routes';
import {
  SEARCH_ADD_TO_CART_ERROR_COPY,
  SEARCH_COPY,
  SEARCH_EMPTY_COPY,
  SEARCH_ERROR_CODE,
  SEARCH_ERROR_COPY,
  SEARCH_SORT_OPTIONS,
  SEARCH_TOAST_COPY,
  type SearchSort,
} from '@/constants/search';
import { ApiError, queryKeys, toApiError } from '@/lib';
import { addCartItem } from '@/services/cartService';
import {
  recordSearchSelection,
  searchQueries,
  type SearchProductItem,
} from '@/services/searchService';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import SearchBarHeader from './components/SearchBarHeader';
import SearchResultSkeleton from './components/SearchResultSkeleton';
import * as S from './SearchResult.styles';

const STALE_PRODUCT_CODES = new Set(['PRODUCT_SOLD_OUT', 'PRODUCT_NOT_READY']);

const findSort = (value: string | null) =>
  SEARCH_SORT_OPTIONS.find((option) => option.value === value) ?? SEARCH_SORT_OPTIONS[0];

// 이어서 받을 수 없어 처음부터 다시 검색해야 하는 오류
const needsRestart = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === SEARCH_ERROR_CODE.STALE_CURSOR || error.code === SEARCH_ERROR_CODE.QUERY_EXPIRED);

export default function SearchResult() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [sortOpen, setSortOpen] = useState(false);
  const keyword = params.get('q')?.trim() ?? '';
  const { value: sort, label: sortLabel } = findSort(params.get('sort'));
  const recordKeyword =
    (location.state as { recordKeyword?: boolean } | null)?.recordKeyword === true;

  const q = useInfiniteQuery({
    ...searchQueries.results(keyword, sort, recordKeyword),
    enabled: keyword.length > 0,
  });
  const { fetchNextPage, isSuccess } = q;
  const endRef = useRef<HTMLDivElement>(null);
  const canLoadMore = q.hasNextPage && !q.isFetching && !q.isFetchNextPageError;

  // 새로고침이나 재조회 때 같은 검색을 또 기록하지 않게 표시를 지움
  useEffect(() => {
    if (recordKeyword && isSuccess) setParams((prev) => prev, { replace: true });
  }, [recordKeyword, isSuccess, setParams]);

  useEffect(() => {
    const end = endRef.current;
    if (!canLoadMore || !end) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '160px 0px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  if (!keyword) return <Navigate to={ROUTES.SEARCH} replace />;

  const totalCount = q.data?.pages[0].totalCount;
  const showControls = q.isPending || !!totalCount;

  const onSortChange = (next: SearchSort) => {
    window.scrollTo(0, 0);
    setParams(
      (prev) => {
        prev.set('sort', next);
        return prev;
      },
      { replace: true },
    );
  };

  const onRestart = () => {
    window.scrollTo(0, 0);
    void qc.resetQueries({ queryKey: queryKeys.search.results({ keyword, sort }) });
  };

  const renderBody = () => {
    if (q.isPending)
      return (
        <S.Content aria-busy aria-label={SEARCH_COPY.loading}>
          <S.Grid>
            <SearchResultSkeleton count={6} />
          </S.Grid>
        </S.Content>
      );
    if (!q.data || !totalCount) {
      const failed = !q.data;
      const { action, ...copy } = failed ? SEARCH_ERROR_COPY : SEARCH_EMPTY_COPY;
      const onClick = () => (failed ? void q.refetch() : void navigate(ROUTES.SEARCH));
      return (
        <S.Centered>
          <EmptyState
            {...copy}
            pose={failed ? 'surprised' : 'detective'}
            action={{ label: action, onClick }}
          />
        </S.Centered>
      );
    }

    const restart = needsRestart(q.error);
    return (
      <S.Content>
        <S.Grid>
          {q.data.pages.flatMap((page) =>
            page.items.map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
                // 선택 토큰은 그 페이지에 실린 상품만 증명함
                onSelect={() => recordSearchSelection(page, product.productId, 'RESULTS')}
              />
            )),
          )}
          {q.isFetchingNextPage && <SearchResultSkeleton count={2} />}
        </S.Grid>
        <S.LoadMore ref={endRef}>
          {q.isFetchNextPageError && !q.isFetchingNextPage && (
            <TextButton onClick={() => (restart ? onRestart() : void fetchNextPage())}>
              {restart ? SEARCH_COPY.restart : SEARCH_COPY.loadMoreError}
            </TextButton>
          )}
        </S.LoadMore>
      </S.Content>
    );
  };

  return (
    <>
      <SearchBarHeader
        mode="result"
        keyword={keyword}
        resetKey={`${keyword}:${sort}`}
        lockHeader={sortOpen}
      >
        {showControls && (
          <S.Controls>
            {totalCount === undefined ? (
              <Skeleton width="4rem" />
            ) : (
              <S.Count role="status">{SEARCH_COPY.count(totalCount)}</S.Count>
            )}
            <SelectMenu
              options={SEARCH_SORT_OPTIONS}
              value={sort}
              onChange={onSortChange}
              onOpenChange={setSortOpen}
              trigger={
                <S.SortChip
                  size="S"
                  aria-pressed={undefined}
                  aria-label={SEARCH_COPY.sort(sortLabel)}
                  trailingIcon={<ChevronDownIcon aria-hidden />}
                >
                  {sortLabel}
                </S.SortChip>
              }
            />
          </S.Controls>
        )}
      </SearchBarHeader>
      {renderBody()}
    </>
  );
}

function ProductCard({ product, onSelect }: { product: SearchProductItem; onSelect: () => void }) {
  const qc = useQueryClient();
  const setCartCount = useCartStore((state) => state.setCount);
  const { productId, name, imageUrl, discountPrice, discountRate, rating, reviewCount } = product;
  const mutationKey = ['cart', 'add', productId] as const;
  const addToCart = useMutation({
    mutationKey,
    mutationFn: () => addCartItem({ productId, quantity: 1 }),
    onSuccess: ({ cartCount }) => {
      setCartCount(cartCount);
      void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: (error) => {
      if (STALE_PRODUCT_CODES.has(toApiError(error).code)) {
        void qc.invalidateQueries({ queryKey: queryKeys.search.all });
        void qc.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
      }
    },
  });

  // 판매 여부나 판매가를 모르는 상품(null)은 서버가 담기를 거절하므로 미리 막음
  const onSale = product.soldOut === false && discountPrice !== null;
  const unavailableLabel = product.soldOut ? SEARCH_COPY.soldOut : SEARCH_COPY.notOnSale;
  const cartLabel = onSale ? SEARCH_COPY.addToCart : unavailableLabel;

  const onAddToCart = () => {
    // 멱등성 키가 없는 API라 리렌더 전 연속 클릭까지 막음
    if (!onSale || qc.isMutating({ mutationKey }) > 0) return;
    addToCart.mutate(undefined, {
      onSuccess: () => toast(SEARCH_TOAST_COPY.addedToCart, { type: 'positive' }),
      onError: (error) => {
        const { code, message } = toApiError(error);
        toast(
          SEARCH_ADD_TO_CART_ERROR_COPY[code] ?? (message || SEARCH_TOAST_COPY.addToCartFailed),
          {
            type: 'danger',
          },
        );
      },
    });
  };

  return (
    <S.Item>
      <S.Photo>
        {!imageUrl && SEARCH_COPY.imagePending}
        {imageUrl && <img src={imageUrl} alt="" loading="lazy" />}
      </S.Photo>
      <S.Info>
        <S.Name to={`/product/${encodeURIComponent(productId)}`} onClick={onSelect}>
          {name}
        </S.Name>
        {discountPrice !== null && (
          <S.Price>
            {!!discountRate && discountRate > 0 && <em>{discountRate}%</em>}
            {discountPrice.toLocaleString('ko-KR')}원
          </S.Price>
        )}
        {rating !== null && (
          <S.Rating>
            <StarIcon width={14} height={14} aria-hidden />
            {rating.toFixed(1)}
            {reviewCount !== null && ` (${reviewCount.toLocaleString('ko-KR')})`}
          </S.Rating>
        )}
        <S.CartSlot>
          <S.CartButton
            variant="secondary"
            size="M"
            fullWidth
            icon={onSale && <CartIcon aria-hidden />}
            disabled={!onSale || addToCart.isPending}
            aria-label={`${name} ${cartLabel}`}
            onClick={onAddToCart}
          >
            {cartLabel}
          </S.CartButton>
        </S.CartSlot>
      </S.Info>
    </S.Item>
  );
}
