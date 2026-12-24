import Skeleton from '@/components/Skeleton';
import * as S from './SwipeCardSkeleton.styles';

export default function SwipeCardSkeleton() {
  return (
    <S.Stage aria-label="추천 상품을 불러오는 중">
      <S.CardSkeleton shape="box" width="100%" height="100%" />
      <S.RankSkeleton shape="box" width="6.9375rem" height="2rem" />
      <S.DetailSkeleton shape="circle" width="2.75rem" height="2.75rem" />
      <S.ActionsRow>
        <Skeleton shape="circle" width="3.5rem" height="3.5rem" />
        <Skeleton shape="circle" width="3.5rem" height="3.5rem" />
        <S.CartSkeleton shape="box" width="100%" height="3.5rem" />
      </S.ActionsRow>
    </S.Stage>
  );
}
