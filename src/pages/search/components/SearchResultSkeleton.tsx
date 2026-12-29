import Skeleton from '@/components/Skeleton';
import * as S from '../SearchResult.styles';

export default function SearchResultSkeleton({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <S.Item key={`skeleton-${index}`} aria-hidden>
      <Skeleton shape="box" width="100%" height="10.625rem" />
      <S.Info>
        <Skeleton width="100%" />
        <Skeleton width="70%" height="0.875rem" />
        <Skeleton width="45%" height="0.625rem" />
        <S.CartSlot>
          <Skeleton shape="box" width="100%" height="3rem" />
        </S.CartSlot>
      </S.Info>
    </S.Item>
  ));
}
