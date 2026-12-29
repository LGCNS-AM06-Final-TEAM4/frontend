import { useMutation, useQueryClient } from '@tanstack/react-query';
import { generatePath } from 'react-router';
import CartIcon from '@/assets/icons/cart.svg?react';
import CheckIcon from '@/assets/icons/check.svg?react';
import Skeleton from '@/components/Skeleton';
import SoldOutBadge from '@/components/SoldOutBadge';
import { ROUTES } from '@/constants/routes';
import {
  WISHLIST_ADD_TO_CART_ERROR_COPY,
  WISHLIST_COPY,
  WISHLIST_STALE_PRODUCT_CODES,
  WISHLIST_TOAST_COPY,
} from '@/constants/wishlist';
import { queryKeys, toApiError } from '@/lib';
import { addCartItem } from '@/services/cartService';
import type { WishItem } from '@/services/wishService';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import * as S from './WishlistCard.styles';

export function WishlistSkeletonCards({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <S.SkeletonCard key={index} aria-hidden>
          <S.SkeletonThumbnail>
            <S.ThumbnailSkeleton shape="box" width="100%" height="100%" />
          </S.SkeletonThumbnail>
          <S.SkeletonInfo>
            <Skeleton width="92%" height="0.875rem" />
            <S.SkeletonPriceRow>
              <Skeleton width="2.25rem" height="0.875rem" />
              <Skeleton width="4.5rem" height="0.875rem" />
            </S.SkeletonPriceRow>
          </S.SkeletonInfo>
        </S.SkeletonCard>
      ))}
    </>
  );
}

export function WishlistCard({
  item,
  editing,
  checked,
  selectionDisabled,
  onToggle,
}: {
  item: WishItem;
  editing: boolean;
  checked: boolean;
  selectionDisabled: boolean;
  onToggle: (productId: string) => void;
}) {
  const qc = useQueryClient();
  const mutationKey = ['cart', 'add', item.productId] as const;

  const addToCart = useMutation({
    mutationKey,
    mutationFn: () => addCartItem({ productId: item.productId, quantity: 1 }),
    onSuccess: ({ cartCount }) => {
      useCartStore.getState().setCount(cartCount);
      void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: (error) => {
      if (WISHLIST_STALE_PRODUCT_CODES.has(toApiError(error).code)) {
        void qc.invalidateQueries({ queryKey: queryKeys.wishes.all });
        void qc.invalidateQueries({ queryKey: queryKeys.products.detail(item.productId) });
      }
    },
  });

  const isSoldOut = item.soldOut === true;
  const displayPrice = item.discountPrice ?? item.price;
  const hasDiscount = item.discountRate !== null && item.discountRate > 0 && displayPrice !== null;
  const canAddToCart = item.soldOut === false && item.discountPrice !== null;

  const handleAddToCart = () => {
    if (!canAddToCart || qc.isMutating({ mutationKey }) > 0) return;
    addToCart.mutate(undefined, {
      onSuccess: () => toast(WISHLIST_TOAST_COPY.addedToCart, { type: 'positive' }),
      onError: (error) => {
        const { code, message } = toApiError(error);
        toast(
          WISHLIST_ADD_TO_CART_ERROR_COPY[code] ?? (message || WISHLIST_TOAST_COPY.addToCartFailed),
          { type: 'danger' },
        );
      },
    });
  };

  const thumbnail = (
    <S.ThumbnailFrame $selected={editing && checked}>
      {item.imageUrl ? (
        <S.Thumbnail src={item.imageUrl} alt="" loading="lazy" $soldOut={isSoldOut} />
      ) : (
        <S.ThumbnailPlaceholder>{WISHLIST_COPY.imagePending}</S.ThumbnailPlaceholder>
      )}
      {isSoldOut && (
        <S.SoldOutOverlay aria-hidden>
          <SoldOutBadge />
        </S.SoldOutOverlay>
      )}
      {editing && (
        <S.CardCheck $checked={checked} aria-hidden>
          {checked && <CheckIcon />}
        </S.CardCheck>
      )}
    </S.ThumbnailFrame>
  );

  const priceBlock =
    displayPrice !== null ? (
      <S.PriceRow>
        {hasDiscount && <S.DiscountRate>{item.discountRate}%</S.DiscountRate>}
        <span>{displayPrice.toLocaleString('ko-KR')}원</span>
      </S.PriceRow>
    ) : (
      <S.PriceUnavailable>{WISHLIST_COPY.priceUnknown}</S.PriceUnavailable>
    );

  if (editing) {
    return (
      <S.CardItem>
        <S.SelectCard
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={WISHLIST_COPY.selectItem(item.name)}
          disabled={selectionDisabled}
          onClick={() => onToggle(item.productId)}
        >
          {thumbnail}
          <S.Info $soldOut={isSoldOut}>
            <S.ProductName>{item.name}</S.ProductName>
            {priceBlock}
          </S.Info>
        </S.SelectCard>
      </S.CardItem>
    );
  }

  return (
    <S.CardItem>
      <S.MediaSlot>
        {thumbnail}
        {canAddToCart && (
          <S.CartIconButton
            type="button"
            aria-label={WISHLIST_COPY.addToCart(item.name)}
            disabled={addToCart.isPending}
            aria-busy={addToCart.isPending}
            onClick={handleAddToCart}
          >
            <CartIcon aria-hidden />
          </S.CartIconButton>
        )}
      </S.MediaSlot>
      <S.Info $soldOut={isSoldOut}>
        <S.ProductLink to={generatePath(ROUTES.PRODUCT_DETAIL, { productId: item.productId })}>
          {item.name}
        </S.ProductLink>
        {priceBlock}
      </S.Info>
    </S.CardItem>
  );
}
