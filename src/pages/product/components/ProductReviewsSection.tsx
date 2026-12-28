import type { UseInfiniteQueryResult, InfiniteData } from '@tanstack/react-query';
import type { Ref } from 'react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import type { ProductReview, ProductReviewsPage } from '@/services/productService';
import * as S from '../ProductDetail.styles';

const STARS = [1, 2, 3, 4, 5];

function ReviewCard({ review }: { review: ProductReview }) {
  const { authorDisplay, rating, reviewDate, content } = review;
  return (
    <S.ReviewCard>
      <S.ReviewMeta>
        <span>{authorDisplay?.trim() || '익명'}</span>
        {rating !== null && (
          <S.Stars role="img" aria-label={`별점 ${rating}점`}>
            {STARS.map((star) => (
              <S.Star key={star} as={StarIcon} $filled={star <= Math.round(rating)} aria-hidden />
            ))}
          </S.Stars>
        )}
        {reviewDate && <span>{reviewDate}</span>}
      </S.ReviewMeta>
      {content && <p>{content}</p>}
    </S.ReviewCard>
  );
}

interface ProductReviewsSectionProps {
  ref: Ref<HTMLElement>;
  query: UseInfiniteQueryResult<InfiniteData<ProductReviewsPage>>;
  rating: number | null;
  reviewCount: number | null;
}

export default function ProductReviewsSection({
  ref,
  query,
  rating,
  reviewCount,
}: ProductReviewsSectionProps) {
  const { data, isPending, isError, hasNextPage, isFetching, refetch, fetchNextPage } = query;
  const reviews = data?.pages.flatMap(({ items }) => items) ?? [];
  if (data && reviewCount === null && reviews.length === 0) return null;

  return (
    <S.Section ref={ref}>
      <S.ReviewHeading>
        <h2>리뷰{reviewCount ? ` ${reviewCount.toLocaleString('ko-KR')}` : ''}</h2>
        {!!reviewCount && rating !== null && (
          <strong>
            <StarIcon aria-hidden />
            {rating.toFixed(1)}
          </strong>
        )}
      </S.ReviewHeading>
      {isPending && <Skeleton shape="box" width="100%" height="6rem" />}
      {data && reviewCount === 0 && reviews.length === 0 && (
        <EmptyState size="inline" title="아직 리뷰가 없어요" />
      )}
      {reviews.map((review) => (
        <ReviewCard key={review.reviewId} review={review} />
      ))}
      {(hasNextPage || isError) && (
        <Button
          variant="tertiary"
          size="M"
          disabled={isFetching}
          onClick={() => void (data ? fetchNextPage() : refetch())}
        >
          {isError ? '리뷰를 불러오지 못했어요. 다시 시도' : '리뷰 더 보기'}
        </Button>
      )}
    </S.Section>
  );
}
