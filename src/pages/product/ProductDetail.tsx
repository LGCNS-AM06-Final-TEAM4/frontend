import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CartIcon from '@/assets/icons/cart.svg?react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartFillIcon from '@/assets/icons/heart-fill.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import moleAvatar from '@/assets/images/mole/default-avatar.webp';
import {
  ADD_TO_CART_ERROR_COPY,
  PRODUCT_DETAIL_COPY,
  PRODUCT_DETAIL_TOAST_COPY,
} from '@/constants/productDetail';
import { ROUTES } from '@/constants/routes';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys, toApiError } from '@/lib';
import NotFound from '@/pages/error/NotFound';
import ServerError from '@/pages/error/ServerError';
import { addCartItem } from '@/services/cartService';
import {
  productQueries,
  type ProductDetail as Product,
  type RecommendationOrigin,
} from '@/services/productService';
import {
  patchHomeWishlistCache,
  syncHomeAuthorityRevision,
  toggleWish,
  wishStatusQuery,
  type WishState,
} from '@/services/wishService';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import { hasPreviousHistory } from '@/utils/history';
import ProductDetailHero from './components/ProductDetailHero';
import ProductDetailSkeleton from './components/ProductDetailSkeleton';
import ProductReviewsSection from './components/ProductReviewsSection';
import * as S from './ProductDetail.styles';

const won = (price: number) => `${price.toLocaleString('ko-KR')}원`;

const STALE_PRODUCT_CODES = ['PRODUCT_SOLD_OUT', 'PRODUCT_NOT_READY'];
const STALE_WISH_CODES = ['STALE_EPOCH', 'WISH_CONFLICT'];
const isStaleWish = (error: Error) => STALE_WISH_CODES.includes(toApiError(error).code);

function useWish(productId: string) {
  const queryClient = useQueryClient();
  const query = wishStatusQuery(productId);
  const { data, isFetching, refetch } = useQuery(query);
  const mutationKey = ['wishes', 'toggle', productId];

  const { mutate, isPending } = useMutation({
    mutationKey,
    mutationFn: (current: WishState) => toggleWish(productId, current),
    onMutate: async (current) => {
      await queryClient.cancelQueries(query);
      queryClient.setQueryData(query.queryKey, { ...current, wished: !current.wished });
    },
    onSuccess: (next) => {
      queryClient.setQueryData(query.queryKey, next);
      patchHomeWishlistCache(queryClient, productId, next.wished);
      syncHomeAuthorityRevision(queryClient, next.authorityRevision);
      if (typeof next.wishCount === 'number') {
        queryClient.setQueryData<number>(queryKeys.home.wishCount(), next.wishCount);
      }
    },
    onError: (error, current) => {
      queryClient.setQueryData(query.queryKey, current);
      if (isStaleWish(error)) void queryClient.invalidateQueries(query);
    },
  });

  const toggle = () => {
    // 다시 그려지기 전의 연속 클릭까지 막음
    if (queryClient.isMutating({ mutationKey }) > 0) return;
    if (data)
      return mutate(data, {
        onSuccess: ({ wished }) =>
          toast(wished ? PRODUCT_DETAIL_TOAST_COPY.wished : PRODUCT_DETAIL_TOAST_COPY.unwished),
        onError: (error) =>
          toast(
            isStaleWish(error)
              ? PRODUCT_DETAIL_TOAST_COPY.wishStale
              : PRODUCT_DETAIL_TOAST_COPY.wishFailed,
            { type: 'danger' },
          ),
      });
    toast(PRODUCT_DETAIL_TOAST_COPY.wishLoadFailed, { type: 'danger' });
    void refetch();
  };

  return { wished: data?.wished ?? false, disabled: isPending || isFetching, toggle };
}

function useAddToCart(productId: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const mutationKey = ['cart', 'add', productId];

  const { mutate, isPending } = useMutation({
    mutationKey,
    mutationFn: () => addCartItem({ productId, quantity: 1 }),
    onSuccess: ({ cartCount }) => {
      useCartStore.getState().setCount(cartCount);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: (error) => {
      if (STALE_PRODUCT_CODES.includes(toApiError(error).code))
        void queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
    },
  });

  // 멱등성 키가 없는 API라 요청이 끝나기 전에는 다시 보내지 않음
  const add = () => {
    if (queryClient.isMutating({ mutationKey }) > 0) return;
    mutate(undefined, {
      onSuccess: () =>
        toast(PRODUCT_DETAIL_TOAST_COPY.cartAdded, {
          type: 'positive',
          duration: 3000,
          action: {
            label: PRODUCT_DETAIL_TOAST_COPY.cartView,
            onClick: () => void navigate(ROUTES.CART),
          },
        }),
      onError: (error) => {
        const { code, message } = toApiError(error);
        toast(ADD_TO_CART_ERROR_COPY[code] ?? message, { type: 'danger' });
      },
    });
  };
  return { add, isPending };
}

function ProductDetailContent({ product }: { product: Product }) {
  const { productId, name, price, discountPrice, discountRate, saleStatus, soldOut } = product;
  const origin = useLocation().state as RecommendationOrigin | null;
  const { data: reason } = useQuery(
    productQueries.reason(productId, origin?.fromHomePersonal ? origin : null),
  );
  const reviews = useInfiniteQuery(productQueries.reviews(productId));
  const wish = useWish(productId);
  const cart = useAddToCart(productId);
  const footerRef = useRef<HTMLDivElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const reviewsRef = useRef<HTMLElement>(null);
  useToastAbove(footerRef, cartButtonRef);

  const { rating, reviewCount } = reviews.data?.pages[0] ?? product;
  const hasNoReviews = reviewCount === 0 && reviews.data?.pages[0]?.items.length === 0;
  const isSoldOut = soldOut === true || saleStatus === 'SOLD_OUT';
  const isUnavailable = saleStatus === 'UNKNOWN' || soldOut === null || discountPrice === null;
  const isDiscounted =
    !!discountRate &&
    discountRate > 0 &&
    price !== null &&
    discountPrice !== null &&
    price > discountPrice;
  const specs = [
    [PRODUCT_DETAIL_COPY.ingredients, product.ingredientsText],
    [PRODUCT_DETAIL_COPY.allergens, product.allergensText],
    [PRODUCT_DETAIL_COPY.storage, product.storageText],
  ].filter(([, text]) => text?.trim());
  const cartLabel = isUnavailable
    ? PRODUCT_DETAIL_COPY.cartUnavailable
    : PRODUCT_DETAIL_COPY.addToCart;

  const scrollToReviews = () => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reviewsRef.current?.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth' });
  };

  return (
    <>
      <ProductDetailHero name={name} imageUrls={product.imageUrls} dimmed={isSoldOut} />
      <S.Info>
        <S.Stack>
          <S.Identity $dimmed={isSoldOut}>
            {product.brand && <S.Brand>{product.brand}</S.Brand>}
            <h1>{name}</h1>
            {product.description && <p>{product.description}</p>}
          </S.Identity>
          {hasNoReviews && <S.NoReviews>{PRODUCT_DETAIL_COPY.noReviews}</S.NoReviews>}
          {!!reviewCount && (
            <S.ReviewLink type="button" onClick={scrollToReviews}>
              {rating !== null && (
                <strong>
                  <StarIcon aria-hidden />
                  {rating.toFixed(1)}
                </strong>
              )}
              리뷰 {reviewCount.toLocaleString('ko-KR')}개
              <ChevronRightIcon aria-hidden />
            </S.ReviewLink>
          )}
        </S.Stack>
        <S.Stack>
          {isDiscounted && <S.OriginalPrice>{won(price)}</S.OriginalPrice>}
          <S.Row>
            <S.Price $dimmed={isSoldOut}>
              {isDiscounted && <em>{discountRate}%</em>}
              {discountPrice === null ? PRODUCT_DETAIL_COPY.priceUnknown : won(discountPrice)}
            </S.Price>
            {isSoldOut && (
              <S.SoldOutBadge tone="dark">{PRODUCT_DETAIL_COPY.soldOut}</S.SoldOutBadge>
            )}
          </S.Row>
        </S.Stack>
        {reason?.message && reason.reasonType !== 'NONE' && (
          <S.Reason>
            <img src={moleAvatar} alt="" />
            {reason.message}
          </S.Reason>
        )}
      </S.Info>
      {product.detailText?.trim() && (
        <S.Section>
          <h2>{PRODUCT_DETAIL_COPY.description}</h2>
          <p>{product.detailText}</p>
        </S.Section>
      )}
      {(specs.length > 0 || product.detailImageUrls.length > 0) && (
        <S.Section>
          <h2>{PRODUCT_DETAIL_COPY.specs}</h2>
          {specs.map(([label, text]) => (
            <dl key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </dl>
          ))}
          {product.detailImageUrls.map((url, i) => (
            <img
              key={`${i}-${url}`}
              src={url}
              alt={`${name} ${PRODUCT_DETAIL_COPY.specs} ${i + 1}`}
              loading="lazy"
            />
          ))}
        </S.Section>
      )}
      <ProductReviewsSection
        ref={reviewsRef}
        query={reviews}
        rating={rating}
        reviewCount={reviewCount}
      />
      <S.Footer ref={footerRef}>
        <S.WishButton
          aria-label={wish.wished ? PRODUCT_DETAIL_COPY.unwish : PRODUCT_DETAIL_COPY.wish}
          aria-pressed={wish.wished}
          disabled={wish.disabled}
          onClick={wish.toggle}
        >
          {wish.wished ? <HeartFillIcon /> : <HeartIcon />}
        </S.WishButton>
        <S.CartButton
          ref={cartButtonRef}
          icon={!isSoldOut && !isUnavailable && <CartIcon />}
          disabled={isSoldOut || isUnavailable || cart.isPending}
          aria-busy={cart.isPending}
          onClick={cart.add}
        >
          {isSoldOut ? PRODUCT_DETAIL_COPY.cartSoldOut : cartLabel}
        </S.CartButton>
      </S.Footer>
    </>
  );
}

export default function ProductDetail() {
  const { productId = '' } = useParams();
  const navigate = useNavigate();
  const { data, error, refetch } = useQuery(productQueries.detail(productId));
  useLayoutEffect(() => void window.scrollTo(0, 0), [productId]);

  if (!data && error) {
    const { status, code } = toApiError(error);
    if (status === 404 || code === 'PRODUCT_NOT_FOUND') return <NotFound />;
    return <ServerError onRetry={() => void refetch()} />;
  }

  const goBack = () =>
    void (hasPreviousHistory() ? navigate(-1) : navigate(ROUTES.HOME, { replace: true }));

  return (
    <S.Page>
      <S.BackButton size="M" aria-label={PRODUCT_DETAIL_COPY.back} onClick={goBack}>
        <BackIcon />
      </S.BackButton>
      {data ? <ProductDetailContent key={productId} product={data} /> : <ProductDetailSkeleton />}
    </S.Page>
  );
}
