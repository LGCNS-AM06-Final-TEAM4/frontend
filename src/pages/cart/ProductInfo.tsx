import CloseIcon from '@/assets/icons/close.svg?react';
import Stepper from '@/components/Stepper';
import { CART_COPY } from '@/constants/cart';
import type { CartProduct } from '@/services/cartService';
import { formatPrice } from './cartSelection';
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
        <S.RemoveButton aria-label={`${name} 삭제`} onClick={onRemove}>
          <CloseIcon aria-hidden />
        </S.RemoveButton>
      </S.NameRow>
      {soldOut ? (
        <>
          <S.BottomRow>
            <S.SoldOutBadge>{CART_COPY.soldOut}</S.SoldOutBadge>
          </S.BottomRow>
          <S.SoldOutHint>{CART_COPY.soldOutHint}</S.SoldOutHint>
        </>
      ) : (
        <S.BottomRow>
          <S.Price>{formatPrice(price * quantity)}</S.Price>
          <Stepper label={name} value={quantity} onChange={onQuantityChange} />
        </S.BottomRow>
      )}
    </S.Content>
  );
}
