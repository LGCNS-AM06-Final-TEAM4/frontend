import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef, type RefObject } from 'react';
import CartIcon from '@/assets/icons/cart.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import {
  homeSwipeQueries,
  type HomeListProduct,
  type HomeSession,
} from '@/services/homeSwipeService';
import * as S from './HomeViews.styles';

const skeletons = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <S.Item key={`skeleton-${i}`} aria-hidden>
      <Skeleton shape="box" width="100%" height="10.625rem" />
      <S.Info>
        <Skeleton width="100%" />
        <span>
          <Skeleton width="25%" height="0.875rem" />
          <Skeleton width="45%" height="0.875rem" />
        </span>
        <span>
          <Skeleton shape="circle" width="0.875rem" height="0.875rem" />
          <Skeleton width="38%" height="0.625rem" />
        </span>
        <Skeleton shape="box" width="100%" height="3rem" />
      </S.Info>
    </S.Item>
  ));

export function HomeListSkeleton() {
  return <S.Grid aria-label="상품 목록을 불러오는 중">{skeletons(6)}</S.Grid>;
}

export default function HomeListView({
  session,
  anchorProductId,
  gridRef,
  onAnchorLost,
  onCartAdd,
}: {
  session: HomeSession;
  anchorProductId: string | null;
  gridRef: RefObject<HTMLUListElement | null>;
  onAnchorLost: () => void;
  onCartAdd: (product: HomeListProduct) => void;
}) {
  const q = useInfiniteQuery(homeSwipeQueries.products(session, anchorProductId));
  const { fetchNextPage } = q;
  const endRef = useRef<HTMLDivElement>(null);
  const canLoadMore = q.hasNextPage && !q.isFetching && !q.isFetchNextPageError;

  useEffect(() => {
    const end = endRef.current;
    if (!canLoadMore || !end) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && void fetchNextPage(),
      { rootMargin: '160px 0px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  if (q.isPending) return <HomeListSkeleton />;
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];
  if (!q.data)
    return (
      <EmptyState
        pose="surprised"
        title="상품 목록을 불러오지 못했어요"
        description="잠시 후 다시 시도해 주세요"
        action={{
          label: '다시 시도',
          // 기준 상품이 내려갔을 수 있어 처음부터 다시 받음
          onClick: () => (anchorProductId ? onAnchorLost() : void q.refetch()),
        }}
      />
    );
  if (!items.length)
    return <EmptyState title="보여드릴 상품이 없어요" description="다른 카테고리를 골라 보세요" />;

  return (
    <>
      <S.Grid ref={gridRef}>
        {items.map((p) => (
          <S.Item key={p.productId} data-product-id={p.productId}>
            <S.Photo>
              이미지를 준비 중이에요
              {p.imageUrl && <img src={p.imageUrl} alt="" loading="lazy" />}
            </S.Photo>
            <S.Info>
              <S.Name to={`/product/${p.productId}`}>{p.name}</S.Name>
              <S.Price>
                {p.discountRate > 0 && <em>{p.discountRate}%</em>}
                {p.discountPrice.toLocaleString('ko-KR')}원
              </S.Price>
              <S.Rating>
                <StarIcon width={14} height={14} aria-hidden />
                {p.rating.toFixed(1)} ({p.reviewCount.toLocaleString('ko-KR')})
              </S.Rating>
              <S.CartButton
                variant="secondary"
                size="M"
                fullWidth
                icon={!p.soldOut && <CartIcon />}
                disabled={p.soldOut}
                aria-label={`${p.name} ${p.soldOut ? '품절' : '장바구니 담기'}`}
                onClick={() => onCartAdd(p)}
              >
                {p.soldOut ? '품절' : '장바구니 담기'}
              </S.CartButton>
            </S.Info>
          </S.Item>
        ))}
        {q.isFetchingNextPage && skeletons(2)}
      </S.Grid>
      <S.LoadMore ref={endRef}>
        {q.isFetchNextPageError && !q.isFetchingNextPage && (
          <TextButton onClick={() => void fetchNextPage()}>
            더 불러오지 못했어요. 다시 시도
          </TextButton>
        )}
      </S.LoadMore>
    </>
  );
}
