import { generatePath, useNavigate } from 'react-router';
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import Checkbox from '@/components/Checkbox';
import TextButton from '@/components/TextButton';
import { CART_COPY } from '@/constants/cart';
import { ROUTES } from '@/constants/routes';
import type { CartCombo } from '@/services/cartService';
import { formatPrice, sumPrice } from './cartSelection';
import * as S from './ComboRow.styles';
import ProductInfo from './ProductInfo';
import { RemoveButton, Thumb } from './cartParts.styles';

interface ComboRowProps {
  combo: CartCombo;
  checked: boolean;
  expanded: boolean;
  onCheck: (checked: boolean) => void;
  onToggle: () => void;
  onRemove: () => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
}

export default function ComboRow({
  combo,
  checked,
  expanded,
  onCheck,
  onToggle,
  onRemove,
  onQuantityChange,
  onRemoveItem,
}: ComboRowProps) {
  const navigate = useNavigate();
  const { id, comboId, detailRef, title, author, items } = combo;
  const panelId = `cart-combo-${id}`;

  return (
    <S.Card>
      <S.Head>
        <Checkbox aria-label={`${title} 선택`} checked={checked} onChange={onCheck} />
        <S.Toggle aria-expanded={expanded} aria-controls={panelId} onClick={onToggle}>
          <S.Thumbs aria-hidden>
            {items.slice(0, expanded ? 3 : 2).map((item) => (
              <S.StackedThumb key={item.id} $size="2.5rem">
                {item.image && <img src={item.image} alt="" />}
              </S.StackedThumb>
            ))}
          </S.Thumbs>
          <S.TextGroup>
            <S.Title>{title}</S.Title>
            <S.MetaLine>
              {author && (
                <>
                  <S.Author>by {author}</S.Author>
                  <S.Slash aria-hidden>/</S.Slash>
                </>
              )}
              <S.MetaValue>{items.length}개</S.MetaValue>
              <S.Slash aria-hidden>/</S.Slash>
              <S.MetaValue>{formatPrice(sumPrice(items))}</S.MetaValue>
            </S.MetaLine>
          </S.TextGroup>
          <S.Chevron $expanded={expanded} aria-hidden>
            <ChevronDownIcon />
          </S.Chevron>
        </S.Toggle>
        {!expanded && (
          <RemoveButton aria-label={`${title} 삭제`} onClick={onRemove}>
            <CloseIcon aria-hidden />
          </RemoveButton>
        )}
      </S.Head>
      {expanded && (
        <>
          <S.Items id={panelId}>
            {items.map((item) => (
              <S.Item key={item.id}>
                <Thumb $size="2.5rem" $dimmed={item.soldOut}>
                  {item.image && <img src={item.image} alt="" />}
                </Thumb>
                <ProductInfo
                  product={item}
                  onQuantityChange={(quantity) => onQuantityChange(item.id, quantity)}
                  onRemove={() => onRemoveItem(item.id)}
                />
              </S.Item>
            ))}
          </S.Items>
          <TextButton
            onClick={() =>
              navigate(
                detailRef
                  ? `${generatePath(ROUTES.COMBO_DETAIL, { comboId: detailRef.id })}?type=${detailRef.type}`
                  : generatePath(ROUTES.AI_CART_COMBO, { comboId }),
              )
            }
          >
            {CART_COPY.comboDetail}
          </TextButton>
        </>
      )}
    </S.Card>
  );
}
