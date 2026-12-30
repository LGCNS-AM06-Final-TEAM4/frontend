import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { generatePath, useParams } from 'react-router';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import PageLoading from '@/components/PageLoading';
import TopBar from '@/components/TopBar';
import { ORDER_DETAIL_COPY, ORDER_HISTORY_COPY, PREPARING_MODAL_COPY } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib';
import { formatPrice } from '@/pages/cart/cartSelection';
import { getOrderDetail } from '@/services/orderService';
import * as S from './OrderDetail.styles';
import { formatOrderDate } from './orderDate';

export default function OrderDetail() {
  const { orderId = '' } = useParams();
  const [preparingOpen, setPreparingOpen] = useState(false);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => getOrderDetail(orderId),
    enabled: !!orderId,
  });

  const renderContent = () => {
    if (isPending) return <PageLoading />;
    if (isError || !data) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={ORDER_DETAIL_COPY.loadError}
            action={{ label: ORDER_DETAIL_COPY.retry, onClick: () => void refetch() }}
          />
        </S.Centered>
      );
    }

    const itemsAmount = data.items.reduce((sum, { amount }) => sum + amount, 0);
    return (
      <S.Inner>
        <S.Summary>
          <h1>{ORDER_HISTORY_COPY.status[data.status]}</h1>
          <p>{ORDER_DETAIL_COPY.orderedOn(formatOrderDate(data.orderedAt))}</p>
        </S.Summary>

        <S.Section aria-labelledby="order-items">
          <S.Label id="order-items">
            {ORDER_DETAIL_COPY.items}
            <strong>{data.items.length}</strong>
          </S.Label>
          <S.Items>
            {data.items.map((item) => (
              <li key={item.skuId}>
                <S.ItemRow to={generatePath(ROUTES.PRODUCT_DETAIL, { productId: item.productId })}>
                  <S.Thumbnail src={item.imageUrl} />
                  <S.ItemText>
                    <strong>{item.name}</strong>
                    <span>{formatPrice(item.price)}</span>
                  </S.ItemText>
                  <S.Quantity>{ORDER_DETAIL_COPY.quantity(item.quantity)}</S.Quantity>
                </S.ItemRow>
              </li>
            ))}
          </S.Items>
        </S.Section>

        <S.Section aria-labelledby="order-payment">
          <S.Label id="order-payment">{ORDER_DETAIL_COPY.payment}</S.Label>
          <S.Payment>
            <S.PaymentRow>
              <dt>{ORDER_DETAIL_COPY.itemsAmount}</dt>
              <dd>{formatPrice(itemsAmount)}</dd>
            </S.PaymentRow>
            <S.PaymentRow>
              <dt>{ORDER_DETAIL_COPY.shipping}</dt>
              <dd>{formatPrice(0)}</dd>
            </S.PaymentRow>
            <S.PaymentRow>
              <dt>{ORDER_DETAIL_COPY.method}</dt>
              <dd>{ORDER_DETAIL_COPY.mockPayment}</dd>
            </S.PaymentRow>
            <S.Divider />
            <S.PaymentRow $total>
              <dt>{ORDER_DETAIL_COPY.paidAmount}</dt>
              <dd>{formatPrice(data.paidAmount)}</dd>
            </S.PaymentRow>
          </S.Payment>
        </S.Section>

        <S.Footer>
          <Button variant="tertiary" size="M" onClick={() => setPreparingOpen(true)}>
            {ORDER_DETAIL_COPY.delete}
          </Button>
          <Button size="M" onClick={() => setPreparingOpen(true)}>
            {ORDER_DETAIL_COPY.review}
          </Button>
        </S.Footer>
      </S.Inner>
    );
  };

  return (
    <S.Page>
      <TopBar title={ORDER_DETAIL_COPY.title} background="gray" />
      <S.Content>{renderContent()}</S.Content>
      <Modal
        open={preparingOpen}
        onOpenChange={setPreparingOpen}
        title={PREPARING_MODAL_COPY.title}
        description={PREPARING_MODAL_COPY.description}
        confirmLabel={PREPARING_MODAL_COPY.confirm}
        onConfirm={() => setPreparingOpen(false)}
      />
    </S.Page>
  );
}
