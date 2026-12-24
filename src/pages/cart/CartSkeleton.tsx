import Button from '@/components/Button';
import Skeleton from '@/components/Skeleton';
import { CART_COPY } from '@/constants/cart';
import * as S from './Cart.styles';
import SummaryBar from './SummaryBar';

const COMBO_ROWS = 3;
const ITEM_ROWS = 2;

export default function CartSkeleton() {
  return (
    <>
      <S.Content aria-hidden>
        <S.SelectBar>
          <Skeleton shape="circle" width="1.5rem" height="1.5rem" />
          <Skeleton width="3.4375rem" height="0.6875rem" />
          <Skeleton width="2rem" height="0.625rem" />
          <S.Spacer />
          <Skeleton shape="box" width="3.6875rem" height="3rem" />
        </S.SelectBar>
        <S.Heading>
          <Skeleton width="1.9375rem" height="0.875rem" />
          <Skeleton width="0.75rem" height="0.875rem" />
        </S.Heading>
        {Array.from({ length: COMBO_ROWS }, (_, index) => (
          <S.SkeletonCard key={index}>
            <Skeleton shape="circle" width="1.5rem" height="1.5rem" />
            <S.SkeletonThumbs>
              <Skeleton shape="circle" />
              <Skeleton shape="circle" />
            </S.SkeletonThumbs>
            <S.SkeletonText>
              <Skeleton width="100%" height="0.6875rem" />
              <Skeleton width="8rem" height="1rem" />
            </S.SkeletonText>
            <Skeleton shape="circle" width="1.125rem" height="1.125rem" />
            <Skeleton shape="circle" width="1.125rem" height="1.125rem" />
          </S.SkeletonCard>
        ))}
        <Skeleton width="100%" height="1.0625rem" />
        <S.Heading>
          <Skeleton width="5.0625rem" height="0.875rem" />
        </S.Heading>
        {Array.from({ length: ITEM_ROWS }, (_, index) => (
          <S.SkeletonItemCard key={index}>
            <Skeleton shape="circle" width="1.5rem" height="1.5rem" />
            <Skeleton shape="circle" width="3rem" height="3rem" />
            <S.SkeletonItemContent>
              <S.SkeletonRow>
                <S.FlexSkeleton width="auto" height="0.6875rem" />
                <Skeleton shape="circle" width="1.125rem" height="1.125rem" />
              </S.SkeletonRow>
              <S.SkeletonRow $between>
                <Skeleton width="3.5625rem" height="0.6875rem" />
                <Skeleton shape="box" width="4.5rem" height="1.75rem" />
              </S.SkeletonRow>
            </S.SkeletonItemContent>
          </S.SkeletonItemCard>
        ))}
      </S.Content>
      <SummaryBar
        sum={
          <>
            <Skeleton width="2.5rem" height="0.625rem" />
            <Skeleton width="4.15rem" height="0.875rem" />
          </>
        }
        action={
          <Button variant="tertiary" tabIndex={-1} aria-hidden>
            {CART_COPY.order}
          </Button>
        }
      />
    </>
  );
}
