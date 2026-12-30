import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';
import Button from '@/components/Button';
import Checkbox from '@/components/Checkbox';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import TextButton from '@/components/TextButton';
import { CART_COPY, CART_DELETE_COPY, CART_EMPTY_COPY, CART_ERROR_COPY } from '@/constants/cart';
import type { OrderKind } from '@/constants/order';
import { ROUTES } from '@/constants/routes';
import { ApiError, queryKeys, toApiError } from '@/lib';
import { type Cart, getCart, removeItems } from '@/services/cartService';
import { type CartSelection, createOrder, type OrderItem } from '@/services/orderService';
import { toast } from '@/stores/useToastStore';
import * as S from './Cart.styles';
import CartSkeleton from './CartSkeleton';
import { formatPrice, summarize, toLines } from './cartSelection';
import ComboRow from './ComboRow';
import ItemRow from './ItemRow';
import SummaryBar from './SummaryBar';
import { useCartMutations } from './useCartMutations';
import { flushPendingQuantity } from './cartQuantityQueue';

const CART_QUANTITY_UNSAVED = 'CART_QUANTITY_UNSAVED';

const toggleIn = (set: ReadonlySet<string>, id: string, include: boolean) => {
  const next = new Set(set);
  if (include) next.add(id);
  else next.delete(id);
  return next;
};

interface CartLines {
  comboIds: string[];
  itemIds: string[];
}

interface DeleteRequest {
  lines: CartLines;
  title: string;
  description: string;
  done: string;
}

export default function Cart() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mockEmpty = import.meta.env.DEV && searchParams.get('mock') === 'empty';
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(new Set());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [deleteRequest, setDeleteRequest] = useState<DeleteRequest | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const queryClient = useQueryClient();
  const { changeQuantity, removeLines, dropPendingQuantity } = useCartMutations();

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

  const ordering = useIsMutating({ mutationKey: queryKeys.orders.create() }) > 0;
  const { mutate: order } = useMutation({
    mutationKey: queryKeys.orders.create(),
    mutationFn: async ({
      items,
      selection,
    }: {
      items: OrderItem[];
      selection: CartSelection;
      kind: OrderKind;
    }) => {
      if (!(await flushPendingQuantity())) {
        throw new ApiError(CART_QUANTITY_UNSAVED, CART_ERROR_COPY.quantityUnsaved);
      }
      return createOrder(items, selection);
    },
    onSuccess: ({ orderId }, { items, kind }) => {
      const orderedIds = items.map(({ cartItemId }) => cartItemId);
      dropPendingQuantity(orderedIds);
      queryClient.setQueryData<Cart>(
        queryKeys.cart.detail(),
        (current) => current && removeItems(current, orderedIds),
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.detail() });
      navigate(generatePath(ROUTES.ORDER_COMPLETE, { orderId }), {
        state: { kind },
      });
    },
    onError: (orderError) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.detail() });
      toast(toApiError(orderError).message, { type: 'danger' });
    },
  });

  const placeOrder = () => {
    if (!cart || !summary || ordering) return;
    const orderedIds = new Set(summary.orderItems.map(({ cartItemId }) => cartItemId));
    const hasCombo = cart.combos.some(({ items }) => items.some(({ id }) => orderedIds.has(id)));
    const selected = new Set(summary.selectedIds);
    const selection = {
      cartItemIds: cart.items
        .filter(({ id, soldOut }) => selected.has(id) && !soldOut)
        .map(({ id }) => id),
      cartCombinationIds: cart.combos
        .filter(({ id, items }) => selected.has(id) && items.some(({ soldOut }) => !soldOut))
        .map(({ id }) => id),
    };
    order({ items: summary.orderItems, selection, kind: hasCombo ? 'combo' : 'general' });
  };

  const removeWithToast = (lines: CartLines, message: string) =>
    removeLines(lines, { onSuccess: () => toast(message) });

  const removeItem = (itemId: string) =>
    removeWithToast({ comboIds: [], itemIds: [itemId] }, CART_DELETE_COPY.itemDone);

  const askDelete = (lines: CartLines) => {
    if (!cart) return;
    const { comboIds, itemIds } = lines;
    const singleCombo =
      comboIds.length === 1 && itemIds.length === 0
        ? cart.combos.find(({ id }) => id === comboIds[0])
        : undefined;
    const done =
      comboIds.length === 0
        ? CART_DELETE_COPY.itemDone
        : itemIds.length === 0
          ? CART_DELETE_COPY.comboDone
          : CART_DELETE_COPY.selectedDone;
    setDeleteRequest({
      lines,
      title: singleCombo ? CART_DELETE_COPY.comboTitle : CART_DELETE_COPY.selectedTitle,
      description: singleCombo
        ? CART_DELETE_COPY.comboDescription(singleCombo.items.length)
        : CART_DELETE_COPY.selectedDescription(comboIds.length, itemIds.length),
      done,
    });
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteRequest) removeWithToast(deleteRequest.lines, deleteRequest.done);
    setDeleteOpen(false);
  };

  const removeSelected = () => {
    if (!cart || !summary) return;
    const ids = new Set(summary.selectedIds);
    askDelete({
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
                  onRemove={() => askDelete({ comboIds: [combo.id], itemIds: [] })}
                  onQuantityChange={(itemId, quantity) => changeQuantity({ itemId, quantity })}
                  onRemoveItem={removeItem}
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
                  onRemove={() => removeItem(item.id)}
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
            <Button disabled={summary.orderableCount === 0 || ordering} onClick={placeOrder}>
              {CART_COPY.order}
            </Button>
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
      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={deleteRequest?.title ?? ''}
        description={deleteRequest?.description}
        cancelLabel={CART_DELETE_COPY.cancel}
        confirmLabel={CART_DELETE_COPY.confirm}
        danger
        onConfirm={confirmDelete}
      />
    </S.Page>
  );
}
