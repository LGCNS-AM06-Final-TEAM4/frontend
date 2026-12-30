import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { generatePath, useNavigate } from 'react-router';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import TopBar from '@/components/TopBar';
import { ORDER_HISTORY_COPY } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { formatPrice } from '@/pages/cart/cartSelection';
import { orderHistoryQueryOptions, type OrderHistoryItem } from '@/services/orderService';
import * as S from './MyOrders.styles';

const SKELETON_COUNT = 3;

const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const formatOrderDate = (orderedAt: string) => {
  const parts = KST_DATE.formatToParts(new Date(orderedAt));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}. ${part('month')}. ${part('day')}`;
};

const groupByDate = (orders: OrderHistoryItem[]) =>
  orders.reduce<{ date: string; orders: OrderHistoryItem[] }[]>((groups, order) => {
    const date = formatOrderDate(order.orderedAt);
    const last = groups.at(-1);
    if (last?.date === date) last.orders.push(order);
    else groups.push({ date, orders: [order] });
    return groups;
  }, []);

const orderKey = ({ orderId, orderType, purchaseCombinationIds }: OrderHistoryItem) =>
  `${orderId}:${orderType}:${purchaseCombinationIds[0] ?? ''}`;

const detailPath = ({ orderId, orderType, purchaseCombinationIds }: OrderHistoryItem) =>
  orderType === 'COMBINATION' && purchaseCombinationIds[0]
    ? generatePath(ROUTES.COMBO_DETAIL, { comboId: purchaseCombinationIds[0] })
    : generatePath(ROUTES.MY_ORDER_DETAIL, { orderId });

export default function MyOrders() {
  const navigate = useNavigate();
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    isFetchingNextPage,
    isRefetchError,
    fetchNextPage,
  } = useInfiniteQuery(orderHistoryQueryOptions());
  const orders = data?.pages.flatMap(({ items }) => items) ?? [];
  const endRef = useRef<HTMLDivElement>(null);
  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    const end = endRef.current;
    if (!canLoadMore || !end) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '160px 0px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const renderSkeleton = (count = SKELETON_COUNT) =>
    Array.from({ length: count }, (_, index) => (
      <S.Section key={index} aria-hidden>
        <S.DateHeader as="div">
          <Skeleton width="6.1875rem" height="0.875rem" />
        </S.DateHeader>
        <S.Card as="div">
          <S.SkeletonRow>
            <Skeleton width="3.4375rem" height="0.8125rem" />
            <Skeleton width="7.875rem" height="0.8125rem" />
          </S.SkeletonRow>
          <S.Body>
            <S.ThumbnailSkeleton shape="box" width="4rem" height="4rem" />
            <S.SkeletonText>
              <Skeleton width="5.625rem" height="0.8125rem" />
              <Skeleton width="6.75rem" height="0.625rem" />
            </S.SkeletonText>
          </S.Body>
          <Skeleton shape="box" width="100%" height="3rem" />
        </S.Card>
      </S.Section>
    ));

  const renderContent = () => {
    if (isPending) return renderSkeleton();

    if (isError && orders.length === 0) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={ORDER_HISTORY_COPY.loadError}
            action={{ label: ORDER_HISTORY_COPY.retry, onClick: () => void refetch() }}
          />
        </S.Centered>
      );
    }

    if (orders.length === 0) {
      return (
        <S.Centered>
          <EmptyState
            title={ORDER_HISTORY_COPY.emptyTitle}
            description={ORDER_HISTORY_COPY.emptyDescription}
            action={{ label: ORDER_HISTORY_COPY.goShopping, onClick: () => navigate(ROUTES.HOME) }}
          />
        </S.Centered>
      );
    }

    return (
      <>
        {isRefetchError && (
          <EmptyState
            size="inline"
            pose={null}
            title={ORDER_HISTORY_COPY.loadError}
            action={{ label: ORDER_HISTORY_COPY.retry, onClick: () => void refetch() }}
          />
        )}
        {groupByDate(orders).map(({ date, orders: sameDay }) => (
          <S.Section key={date} aria-label={date}>
            <S.DateHeader>{date}</S.DateHeader>
            {sameDay.map((order) => (
              <S.Card key={orderKey(order)}>
                <S.Status>{ORDER_HISTORY_COPY.status[order.status]}</S.Status>
                <S.Body>
                  <S.Thumbnail src={order.thumbnailUrl} fallbackSrc={order.fallbackImageUrl} />
                  <S.Text>
                    <h3>{order.representativeName}</h3>
                    <p>
                      {ORDER_HISTORY_COPY.summary(order.itemCount, formatPrice(order.paidAmount))}
                    </p>
                  </S.Text>
                </S.Body>
                <Button
                  variant="tertiary"
                  size="M"
                  fullWidth
                  aria-label={`${order.representativeName} ${ORDER_HISTORY_COPY.detail}`}
                  onClick={() => navigate(detailPath(order))}
                >
                  {ORDER_HISTORY_COPY.detail}
                </Button>
              </S.Card>
            ))}
          </S.Section>
        ))}
        {isFetchingNextPage ? (
          renderSkeleton(1)
        ) : isFetchNextPageError ? (
          <EmptyState
            size="inline"
            pose={null}
            title={ORDER_HISTORY_COPY.loadError}
            action={{ label: ORDER_HISTORY_COPY.retry, onClick: () => void fetchNextPage() }}
          />
        ) : (
          <S.End ref={endRef} />
        )}
      </>
    );
  };

  return (
    <S.Page>
      <TopBar title={ORDER_HISTORY_COPY.title} background="gray" />
      <S.Content aria-busy={isPending}>{renderContent()}</S.Content>
    </S.Page>
  );
}
