import Checkbox from '@/components/Checkbox';
import type { CartProduct } from '@/services/cartService';
import * as S from './ItemRow.styles';
import ProductInfo from './ProductInfo';
import { Thumb } from './ProductInfo.styles';

interface ItemRowProps {
  item: CartProduct;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export default function ItemRow({
  item,
  checked,
  onCheck,
  onQuantityChange,
  onRemove,
}: ItemRowProps) {
  return (
    <S.Card>
      <Checkbox aria-label={`${item.name} 선택`} checked={checked} onChange={onCheck} />
      <Thumb $size="3rem" $dimmed={item.soldOut}>
        {item.image && <img src={item.image} alt="" />}
      </Thumb>
      <ProductInfo product={item} onQuantityChange={onQuantityChange} onRemove={onRemove} />
    </S.Card>
  );
}
