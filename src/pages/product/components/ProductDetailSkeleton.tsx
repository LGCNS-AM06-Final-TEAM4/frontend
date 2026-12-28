import CartIcon from '@/assets/icons/cart.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import Skeleton from '@/components/Skeleton';
import * as S from '../ProductDetail.styles';

const line = (height: number, width = '100%') => (
  <Skeleton width={width} height={`${height / 16}rem`} />
);

export default function ProductDetailSkeleton() {
  return (
    <>
      <div role="status" aria-label="상품 정보를 불러오는 중">
        <Skeleton shape="box" width="100%" height="26.25rem" />
        <S.Info>
          <S.Stack>
            {line(11)}
            {line(18)}
            {line(12)}
            <S.Row>
              {line(16, '1rem')}
              {line(11, '1.3125rem')}
              {line(11, '4.125rem')}
            </S.Row>
          </S.Stack>
          <S.Stack>
            {line(11)}
            <S.Row>
              {line(22, '3.5rem')}
              {line(22, '6.3125rem')}
            </S.Row>
          </S.Stack>
          <S.Reason>
            <Skeleton shape="box" width="2.125rem" height="1.8125rem" />
            {line(11, '70%')}
          </S.Reason>
        </S.Info>
        <S.Section as="div">
          {line(14)}
          {line(12)}
          {line(12, '60%')}
          <Skeleton shape="box" width="100%" height="13.75rem" />
        </S.Section>
        <S.Section as="div">
          {line(14, '4.125rem')}
          <Skeleton shape="box" width="100%" height="6.5rem" />
          <Skeleton shape="box" width="100%" height="5rem" />
        </S.Section>
      </div>
      <S.Footer inert>
        <S.WishButton aria-label="찜하기">
          <HeartIcon />
        </S.WishButton>
        <S.CartButton icon={<CartIcon />}>장바구니 담기</S.CartButton>
      </S.Footer>
    </>
  );
}
