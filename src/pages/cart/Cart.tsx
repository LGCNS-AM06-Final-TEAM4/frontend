import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import Button from '@/components/Button';
import Checkbox from '@/components/Checkbox';
import EmptyState from '@/components/EmptyState';
import TextButton from '@/components/TextButton';
import { CART_COPY, CART_EMPTY_COPY, CART_ERROR_COPY } from '@/constants/cart';
import { ROUTES } from '@/constants/routes';
import { queryKeys, toApiError } from '@/lib';
import { getCart } from '@/services/cartService';
import { toast } from '@/stores/useToastStore';
import * as S from './Cart.styles';
import CartSkeleton from './CartSkeleton';
import { formatPrice, summarize, toLines } from './cartSelection';
import ComboRow from './ComboRow';
import ItemRow from './ItemRow';
import SummaryBar from './SummaryBar';
import { useCartMutations } from './useCartMutations';

const toggleIn = (set: ReadonlySet<string>, id: string, include: boolean) => {
  const next = new Set(set);
  if (include) next.add(id);
  else next.delete(id);
  return next;
};

export default function Cart() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mockEmpty = import.meta.env.DEV && searchParams.get('mock') === 'empty';
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(new Set());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const { changeQuantity, removeLines } = useCartMutations();

  const {
    data: cart,
    error,
    isPending,
    isRefetchError,
    refetch,
  } = useQuery({
    queryKey: mockEmpty ? [...queryKeys.cart.detail(), 'mock-empty'] : queryKeys.cart.detail(),
    queryFn: () => getCart({ empty: mockEmpty }),
  });

  const summary = useMemo(() => cart && summarize(cart, deselected), [cart, deselected]);

  useEffect(() => {
    if (isRefetchError) toast(toApiError(error).message, { type: 'danger' });
  }, [isRefetchError, error]);

  const setChecked = (id: string, checked: boolean) =>
    setDeselected((prev) => toggleIn(prev, id, !checked));

  const setAllChecked = (checked: boolean) =>
    setDeselected(checked || !cart ? new Set() : new Set(toLines(cart).map(({ id }) => id)));

  // TODO: 2.9.18 삭제 확인 모달과 삭제 후 토스트 연결
  const removeSelected = () => {
    if (!cart || !summary) return;
    const ids = new Set(summary.selectedIds);
    removeLines({
      comboIds: cart.combos.filter(({ id }) => ids.has(id)).map(({ id }) => id),
      itemIds: cart.items.filter(({ id }) => ids.has(id)).map(({ id }) => id),
    });
  };

  const renderBody = () => {
    if (isPending) return <CartSkeleton />;

    if (!cart || !summary) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={CART_ERROR_COPY.title}
            description={CART_ERROR_COPY.description}
            action={{ label: CART_ERROR_COPY.action, onClick: () => refetch() }}
          />
        </S.Centered>
      );
    }

    if (cart.combos.length === 0 && cart.items.length === 0) {
      return (
        <S.Centered>
          <EmptyState
            pose="basket"
            title={CART_EMPTY_COPY.title}
            description={CART_EMPTY_COPY.description}
            action={{ label: CART_EMPTY_COPY.action, onClick: () => navigate(ROUTES.AI_CART) }}
          />
        </S.Centered>
      );
    }

    return (
      <>
        <S.Content $fadeIn>
          <S.SelectBar>
            <Checkbox
              aria-label={CART_COPY.selectAll}
              checked={summary.allState}
              onChange={setAllChecked}
            />
            <S.SelectLabel aria-hidden>{CART_COPY.selectAll}</S.SelectLabel>
            <S.SelectCount>
              {summary.selectedCount}/{summary.total}
            </S.SelectCount>
            <S.Spacer />
            <TextButton disabled={summary.selectedCount === 0} onClick={removeSelected}>
              {CART_COPY.removeSelected}
            </TextButton>
          </S.SelectBar>

          {cart.combos.length > 0 && (
            <S.Section aria-labelledby="cart-combos">
              <S.Heading id="cart-combos">
                {CART_COPY.comboHeading}
                <S.HeadingCount>{cart.combos.length}</S.HeadingCount>
              </S.Heading>
              {cart.combos.map((combo) => (
                <ComboRow
                  key={combo.id}
                  combo={combo}
                  checked={!deselected.has(combo.id)}
                  expanded={expanded.has(combo.id)}
                  onCheck={(checked) => setChecked(combo.id, checked)}
                  onToggle={() =>
                    setExpanded((prev) => toggleIn(prev, combo.id, !prev.has(combo.id)))
                  }
                  // TODO: 2.9.18 조합 삭제 확인 모달(S-11e) 연결
                  onRemove={() => removeLines({ comboIds: [combo.id] })}
                  onQuantityChange={(itemId, quantity) => changeQuantity({ itemId, quantity })}
                  onRemoveItem={(itemId) => removeLines({ itemIds: [itemId] })}
                />
              ))}
            </S.Section>
          )}

          {cart.combos.length > 0 && cart.items.length > 0 && <S.Divider />}

          {cart.items.length > 0 && (
            <S.Section aria-labelledby="cart-items">
              <S.Heading id="cart-items">
                {CART_COPY.itemHeading}
                <S.HeadingCount>{cart.items.length}</S.HeadingCount>
              </S.Heading>
              {cart.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  checked={!deselected.has(item.id)}
                  onCheck={(checked) => setChecked(item.id, checked)}
                  onQuantityChange={(quantity) => changeQuantity({ itemId: item.id, quantity })}
                  onRemove={() => removeLines({ itemIds: [item.id] })}
                />
              ))}
            </S.Section>
          )}
        </S.Content>
        <SummaryBar
          sum={
            <>
              <S.SumCount>총 {summary.orderableCount}개</S.SumCount>
              <S.SumPrice>{formatPrice(summary.selectedPrice)}</S.SumPrice>
            </>
          }
          action={
            // TODO: 2.9.18 바로 구매 요청 후 주문 완료로 이동
            <Button disabled={summary.orderableCount === 0}>{CART_COPY.order}</Button>
          }
        />
      </>
    );
  };

  return (
    <S.Page>
      <S.Header>
        <S.Title>{CART_COPY.title}</S.Title>
      </S.Header>
      {renderBody()}
    </S.Page>
  );
}
