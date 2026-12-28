import CloseIcon from '@/assets/icons/close.svg?react';
import SoldOutBadge from '@/components/SoldOutBadge';
import Stepper from '@/components/Stepper';
import { CART_COPY } from '@/constants/cart';
import type { CartProduct } from '@/services/cartService';
import { formatPrice } from './cartSelection';
import { RemoveButton } from './cartParts.styles';
import * as S from './ProductInfo.styles';

interface ProductInfoProps {
  product: CartProduct;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export default function ProductInfo({ product, onQuantityChange, onRemove }: ProductInfoProps) {
  const { name, price, quantity, soldOut } = product;

  return (
    <S.Content>
      <S.NameRow>
        <S.Name $dimmed={soldOut}>{name}</S.Name>
        <RemoveButton aria-label={`${name} 삭제`} onClick={onRemove}>
          <CloseIcon aria-hidden />
        </RemoveButton>
      </S.NameRow>
      {soldOut ? (
        <>
          <S.BottomRow>
            <SoldOutBadge />
          </S.BottomRow>
          <S.SoldOutHint>{CART_COPY.soldOutHint}</S.SoldOutHint>
        </>
      ) : (
        <S.BottomRow>
          {/* TODO: 단가 x 수량으로 표시함, 장바구니 API 명세 나오면 단가 표시 여부 확인 */}
          <S.Price>{formatPrice(price * quantity)}</S.Price>
          <Stepper label={name} value={quantity} onChange={onQuantityChange} />
        </S.BottomRow>
      )}
    </S.Content>
  );
}
