import CloseIcon from '@/assets/icons/close.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import SwapIcon from '@/assets/icons/swap.svg?react';
import { COMBO_EDIT_COPY } from '@/constants/aiCombo';
import type { ComboProduct } from '@/services/comboService';
import * as S from './ComboItemRow.styles';
import { formatPrice } from './formatPrice';

interface ComboItemRowProps {
  item: ComboProduct;
  disabled: boolean;
  onSwap: () => void;
  onRemove: () => void;
  onRestore: () => void;
}

export default function ComboItemRow({
  item,
  disabled,
  onSwap,
  onRemove,
  onRestore,
}: ComboItemRowProps) {
  const { name, price, quantity, image, allergen, removed = false } = item;
  const warning = !!allergen && !removed;

  return (
    <S.Row $warning={warning}>
      <S.Thumb $warning={warning}>
        {image && <img src={image} alt="" />}
        {warning && <S.AllergyBadge>{allergen}</S.AllergyBadge>}
      </S.Thumb>
      <S.Text $warning={warning}>
        <S.Name $warning={warning} $removed={removed}>
          {name}
        </S.Name>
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
      {removed ? (
        <S.Restore
          aria-label={`${name} ${COMBO_EDIT_COPY.restore}`}
          disabled={disabled}
          onClick={onRestore}
        >
          <PlusIcon aria-hidden />
        </S.Restore>
      ) : (
        <S.Controls>
          <S.Control
            aria-label={`${name} ${COMBO_EDIT_COPY.swap}`}
            disabled={disabled}
            onClick={onSwap}
          >
            <SwapIcon aria-hidden />
          </S.Control>
          <S.Control
            aria-label={`${name} ${COMBO_EDIT_COPY.remove}`}
            disabled={disabled}
            onClick={onRemove}
          >
            <CloseIcon aria-hidden />
          </S.Control>
        </S.Controls>
      )}
    </S.Row>
  );
}
