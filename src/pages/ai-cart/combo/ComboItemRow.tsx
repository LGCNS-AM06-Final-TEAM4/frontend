import CloseIcon from '@/assets/icons/close.svg?react';
import SwapIcon from '@/assets/icons/swap.svg?react';
import { COMBO_EDIT_COPY } from '@/constants/aiCombo';
import type { ComboProduct } from '@/services/comboService';
import * as S from './ComboItemRow.styles';
import { formatPrice } from './formatPrice';

interface ComboItemRowProps {
  item: ComboProduct;
  onSwap: () => void;
  onRemove: () => void;
}

export default function ComboItemRow({ item, onSwap, onRemove }: ComboItemRowProps) {
  const { name, price, quantity, image, allergen } = item;
  const warning = !!allergen;

  return (
    <S.Row $warning={warning}>
      <S.Thumb $warning={warning}>{image && <img src={image} alt="" />}</S.Thumb>
      {allergen && (
        <S.AllergyBadge>
          <span aria-hidden>!</span>
          {allergen}
        </S.AllergyBadge>
      )}
      <S.Text $warning={warning}>
        <S.Name $warning={warning}>{name}</S.Name>
        {warning ? (
          <S.Meta>
            {formatPrice(price)} / {quantity}개
          </S.Meta>
        ) : (
          <S.Meta>
            {formatPrice(price)}
            <S.Slash aria-hidden>/</S.Slash>
            {quantity}개
          </S.Meta>
        )}
      </S.Text>
      <S.Controls>
        <S.Control aria-label={`${name} ${COMBO_EDIT_COPY.swap}`} onClick={onSwap}>
          <SwapIcon aria-hidden />
        </S.Control>
        <S.Control aria-label={`${name} ${COMBO_EDIT_COPY.remove}`} onClick={onRemove}>
          <CloseIcon aria-hidden />
        </S.Control>
      </S.Controls>
    </S.Row>
  );
}
