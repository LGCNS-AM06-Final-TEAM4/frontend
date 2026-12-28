import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CartIcon from '@/assets/icons/cart.svg?react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartFillIcon from '@/assets/icons/heart-fill.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import moleAvatar from '@/assets/images/mole/default-avatar.webp';
import { ROUTES } from '@/constants/routes';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys, toApiError } from '@/lib';
import NotFound from '@/pages/error/NotFound';
import ServerError from '@/pages/error/ServerError';
import { addCartItem } from '@/services/cartService';
import type { HomeFeedPage } from '@/services/homeSwipeService';
import {
  productQueries,
  type ProductDetail as Product,
  type RecommendationOrigin,
} from '@/services/productService';
import { toggleWish, wishStatusQuery, type WishState } from '@/services/wishService';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import ProductDetailHero from './components/ProductDetailHero';
import ProductDetailSkeleton from './components/ProductDetailSkeleton';
import ProductReviewsSection from './components/ProductReviewsSection';
import * as S from './ProductDetail.styles';

const won = (price: number) => `${price.toLocaleString('ko-KR')}원`;

const CART_ERROR_COPY: Record<string, string> = {
  QUANTITY_ABOVE_MAX: '한 상품은 99개까지 담을 수 있어요',
  PRODUCT_SOLD_OUT: '품절된 상품이에요',
  PRODUCT_NOT_READY: '상품 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요',
};
const STALE_PRODUCT_CODES = ['PRODUCT_SOLD_OUT', 'PRODUCT_NOT_READY'];
const STALE_WISH_CODES = ['STALE_EPOCH', 'WISH_CONFLICT'];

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
      // 홈으로 돌아갔을 때 카드의 하트와 찜 개수가 어긋나지 않게 맞춤
      queryClient.setQueriesData<InfiniteData<HomeFeedPage>>(
        { queryKey: [...queryKeys.products.all, 'list'] },
        (feed) => {
          const isStale = feed?.pages.some(({ items }) =>
            items.some(({ id, isWished }) => id === productId && isWished !== next.wished),
          );
          if (!feed || !isStale) return feed;
          return {
            ...feed,
            pages: feed.pages.map((page) => ({
              ...page,
              wishlistCount: Math.max(0, page.wishlistCount + (next.wished ? 1 : -1)),
              items: page.items.map((item) =>
                item.id === productId ? { ...item, isWished: next.wished } : item,
              ),
            })),
          };
        },
      );
      toast(next.wished ? '찜한 상품에 담았어요' : '찜을 해제했어요');
    },
    onError: (error, current) => {
      queryClient.setQueryData(query.queryKey, current);
      const isStale = STALE_WISH_CODES.includes(toApiError(error).code);
      if (isStale) void queryClient.invalidateQueries(query);
      toast(
        isStale
          ? '찜 상태가 바뀌어 다시 불러왔어요. 다시 눌러 주세요'
          : '찜 상태를 바꾸지 못했어요',
        { type: 'danger' },
      );
    },
  });

  const toggle = () => {
    // 다시 그려지기 전의 연속 클릭까지 막음
    if (queryClient.isMutating({ mutationKey }) > 0) return;
    if (data) return mutate(data);
    toast('찜 상태를 불러오지 못했어요. 다시 시도해 주세요', { type: 'danger' });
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
      toast('장바구니에 담았어요', {
        type: 'positive',
        duration: 3000,
        action: { label: '보기', onClick: () => void navigate(ROUTES.CART) },
      });
    },
    onError: (error) => {
      const { code, message } = toApiError(error);
      if (STALE_PRODUCT_CODES.includes(code))
        void queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
      toast(CART_ERROR_COPY[code] ?? message, { type: 'danger' });
    },
  });

  // 멱등성 키가 없는 API라 요청이 끝나기 전에는 다시 보내지 않음
  const add = () => void (queryClient.isMutating({ mutationKey }) || mutate());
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
  const reviewsRef = useRef<HTMLElement>(null);
  useToastAbove(footerRef, footerRef);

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
    ['원재료', product.ingredientsText],
    ['알레르기 정보', product.allergensText],
    ['보관 방법', product.storageText],
  ].filter(([, text]) => text?.trim());
  const cartLabel = isUnavailable ? '지금은 담을 수 없어요' : '장바구니 담기';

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
          {hasNoReviews && <S.NoReviews>아직 리뷰가 없어요</S.NoReviews>}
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
              {discountPrice === null ? '가격 확인 중' : won(discountPrice)}
            </S.Price>
            {isSoldOut && <S.SoldOutBadge tone="dark">품절</S.SoldOutBadge>}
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
          <h2>상품 설명</h2>
          <p>{product.detailText}</p>
        </S.Section>
      )}
      {(specs.length > 0 || product.detailImageUrls.length > 0) && (
        <S.Section>
          <h2>상세 정보</h2>
          {specs.map(([label, text]) => (
            <dl key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </dl>
          ))}
          {product.detailImageUrls.map((url, i) => (
            <img key={`${i}-${url}`} src={url} alt={`${name} 상세 정보 ${i + 1}`} loading="lazy" />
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
          aria-label={wish.wished ? '찜 해제' : '찜하기'}
          aria-pressed={wish.wished}
          disabled={wish.disabled}
          onClick={wish.toggle}
        >
          {wish.wished ? <HeartFillIcon /> : <HeartIcon />}
        </S.WishButton>
        <S.CartButton
          icon={!isSoldOut && !isUnavailable && <CartIcon />}
          disabled={isSoldOut || isUnavailable || cart.isPending}
          aria-busy={cart.isPending}
          onClick={cart.add}
        >
          {isSoldOut ? '품절된 상품이에요' : cartLabel}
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

  if (!data && error)
    return toApiError(error).code === 'PRODUCT_NOT_FOUND' ? (
      <NotFound />
    ) : (
      <ServerError onRetry={() => void refetch()} />
    );

  const goBack = () => {
    const { idx } = (window.history.state ?? {}) as { idx?: number };
    void (idx ? navigate(-1) : navigate(ROUTES.HOME, { replace: true }));
  };

  return (
    <S.Page>
      <S.BackButton size="M" aria-label="뒤로 가기" onClick={goBack}>
        <BackIcon />
      </S.BackButton>
      {data ? <ProductDetailContent key={productId} product={data} /> : <ProductDetailSkeleton />}
    </S.Page>
  );
}
