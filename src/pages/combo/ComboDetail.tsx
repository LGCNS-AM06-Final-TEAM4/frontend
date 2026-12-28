import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import BookmarkIcon from '@/assets/icons/bookmark.svg?react';
import ThumbsUpFillIcon from '@/assets/icons/thumbs-up-fill.svg?react';
import ThumbsUpIcon from '@/assets/icons/thumbs-up.svg?react';
import TrashIcon from '@/assets/icons/trash.svg?react';
import defaultAvatar from '@/assets/images/mole/default-avatar.webp';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import PageLoading from '@/components/PageLoading';
import TopBar from '@/components/TopBar';
import { COMBO_DETAIL_COPY, COMBO_DETAIL_TOAST_COPY } from '@/constants/comboDetail';
import { ROUTES } from '@/constants/routes';
import { useToastAbove } from '@/hooks/useToastAbove';
import { ApiError, queryKeys } from '@/lib';
import NotFound from '@/pages/error/NotFound';
import {
  addComboDetailToCart,
  getComboDetail,
  setComboBookmark,
  setComboLike,
  sumComboDetail,
  type ComboDetail as ComboDetailData,
} from '@/services/comboDetailService';
import { toast } from '@/stores/useToastStore';
import { hasPreviousHistory } from '@/utils/history';
import { formatPrice } from '../ai-cart/combo/formatPrice';
import * as S from './ComboDetail.styles';

const monthDayFormat = new Intl.DateTimeFormat('ko-KR', {
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Seoul',
});

const formatMonthDay = (date: string) => {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return '';
  const parts = monthDayFormat.formatToParts(value);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value;
  return `${get('month')}.${get('day')}`;
};

export default function ComboDetail() {
  const { comboId = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const queryKey = queryKeys.comboDetail.detail(comboId);
  const {
    data: combo,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => getComboDetail(comboId),
  });
  const footerRef = useRef<HTMLDivElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  useToastAbove(footerRef, cartButtonRef, !!combo);

  const patch = (next: Partial<ComboDetailData>) =>
    qc.setQueryData<ComboDetailData>(queryKey, (prev) => prev && { ...prev, ...next });

  const likeKey = [...queryKey, 'like'];
  const bookmarkKey = [...queryKey, 'bookmark'];
  const isIdle = (mutationKey: unknown[]) => qc.isMutating({ mutationKey }) === 0;

  const like = useMutation({
    mutationKey: likeKey,
    mutationFn: (liked: boolean) => setComboLike(comboId, liked),
    onMutate: async (liked) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<ComboDetailData>(queryKey);
      if (prev) patch({ liked, likeCount: prev.likeCount + (liked ? 1 : -1) });
      return prev;
    },
    onSuccess: (result) => patch(result),
    onError: (_error, _liked, prev) => {
      if (prev) patch({ liked: prev.liked, likeCount: prev.likeCount });
      toast(COMBO_DETAIL_TOAST_COPY.likeFailed, { type: 'danger' });
    },
  });

  const bookmark = useMutation({
    mutationKey: bookmarkKey,
    mutationFn: (bookmarked: boolean) => setComboBookmark(comboId, bookmarked),
    onMutate: async (bookmarked) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<ComboDetailData>(queryKey)?.bookmarked;
      patch({ bookmarked });
      return prev;
    },
    onSuccess: (result) => {
      patch(result);
      if (result.bookmarked) toast(COMBO_DETAIL_TOAST_COPY.bookmarked, { type: 'saved' });
    },
    onError: (_error, _bookmarked, prev) => {
      if (prev !== undefined) patch({ bookmarked: prev });
      toast(COMBO_DETAIL_TOAST_COPY.bookmarkFailed, { type: 'danger' });
    },
  });

  const addToCart = useMutation({
    mutationFn: () => addComboDetailToCart(comboId),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.cart.all }),
    onError: () => toast(COMBO_DETAIL_TOAST_COPY.addToCartFailed, { type: 'danger' }),
  });

  const onBack = () =>
    hasPreviousHistory() ? navigate(-1) : navigate(ROUTES.COMMUNITY, { replace: true });

  if (isPending || (!combo && isFetching)) return <PageLoading />;

  if (error instanceof ApiError && error.status === 404) return <NotFound />;

  if (!combo) {
    return (
      <S.Page>
        <TopBar background="gray" onBack={onBack} />
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={COMBO_DETAIL_COPY.loadError}
            action={{ label: COMBO_DETAIL_COPY.retry, onClick: () => refetch() }}
          />
        </S.Centered>
      </S.Page>
    );
  }

  const { title, image, isMine, shared, paidAt, author, intro, hashtags, items } = combo;
  const { likeCount, liked, bookmarked } = combo;
  const canShare = isMine && !!paidAt && !shared;
  const paidDate = paidAt ? formatMonthDay(paidAt) : '';

  return (
    <S.Page>
      <TopBar
        background="gray"
        onBack={onBack}
        right={
          isMine ? (
            // TODO: #73에서 삭제 확인 모달(C-01-2, C-01-3) 연결
            <S.Remove aria-label={COMBO_DETAIL_COPY.remove}>
              <TrashIcon aria-hidden />
            </S.Remove>
          ) : (
            <S.Bookmark
              $on={bookmarked}
              aria-label={COMBO_DETAIL_COPY.bookmark}
              aria-pressed={bookmarked}
              onClick={() => isIdle(bookmarkKey) && bookmark.mutate(!bookmarked)}
            >
              <BookmarkIcon aria-hidden />
            </S.Bookmark>
          )
        }
      />
      <S.Content>
        <S.Hero>{image && <img src={image} alt="" />}</S.Hero>

        {shared ? (
          <S.Intro>
            <S.Author>
              <S.Avatar>
                <img
                  src={author?.avatar ?? defaultAvatar}
                  alt=""
                  onError={({ currentTarget }) => {
                    if (!currentTarget.src.endsWith(defaultAvatar))
                      currentTarget.src = defaultAvatar;
                  }}
                />
              </S.Avatar>
              {author && (
                <S.AuthorText>
                  <strong>{author.name}</strong>
                  <time dateTime={author.sharedAt}>{formatMonthDay(author.sharedAt)}</time>
                </S.AuthorText>
              )}
              {isMine ? (
                <S.Like as="span" $muted={likeCount === 0}>
                  <ThumbsUpIcon aria-hidden />
                  <S.HiddenLabel>{COMBO_DETAIL_COPY.like}</S.HiddenLabel>
                  {likeCount.toLocaleString('ko-KR')}
                </S.Like>
              ) : (
                <S.Like
                  $muted={false}
                  aria-label={`${COMBO_DETAIL_COPY.like} ${likeCount}`}
                  aria-pressed={liked}
                  onClick={() => isIdle(likeKey) && like.mutate(!liked)}
                >
                  {liked ? <ThumbsUpFillIcon aria-hidden /> : <ThumbsUpIcon aria-hidden />}
                  {likeCount.toLocaleString('ko-KR')}
                </S.Like>
              )}
            </S.Author>
            <S.Text>
              <S.Heading>
                <h1>{title}</h1>
                {intro && <p>{intro}</p>}
              </S.Heading>
              {hashtags.length > 0 && (
                <S.Tags>
                  {hashtags.map((tag) => (
                    <S.Tag key={tag}>#{tag}</S.Tag>
                  ))}
                </S.Tags>
              )}
            </S.Text>
          </S.Intro>
        ) : (
          <S.Plain>
            <h1>{title}</h1>
            {paidDate && <p>{COMBO_DETAIL_COPY.paid(paidDate)}</p>}
          </S.Plain>
        )}

        <S.Items aria-labelledby="combo-items">
          <S.ItemsLabel id="combo-items">
            {COMBO_DETAIL_COPY.items}
            <span>{items.length}</span>
          </S.ItemsLabel>
          <S.ItemList>
            {items.map(({ id, productId, name, price, quantity, image: thumb }) => (
              <li key={id}>
                {/* TODO: 상품 상세 화면(P-01)이 생기면 ROUTES 경로로 교체 */}
                <S.Item to={`/product/${productId}`}>
                  <S.Thumb>{thumb && <img src={thumb} alt="" />}</S.Thumb>
                  <S.ItemText>
                    <strong>{name}</strong>
                    <span>{formatPrice(price)}</span>
                  </S.ItemText>
                  <S.Quantity>{quantity}개</S.Quantity>
                </S.Item>
              </li>
            ))}
          </S.ItemList>
          <S.Total>
            <span>{COMBO_DETAIL_COPY.total}</span>
            <strong>{formatPrice(sumComboDetail(items))}</strong>
          </S.Total>
        </S.Items>
      </S.Content>

      <S.Footer ref={footerRef}>
        {canShare ? (
          // TODO: 글쓰기 화면(S-16)이 생기면 ROUTES 경로로 교체
          <Button
            ref={cartButtonRef}
            variant="secondary"
            size="M"
            onClick={() =>
              navigate(`${ROUTES.COMMUNITY}/new?comboId=${encodeURIComponent(comboId)}`)
            }
          >
            {COMBO_DETAIL_COPY.share}
          </Button>
        ) : (
          <Button
            ref={cartButtonRef}
            size="M"
            disabled={addToCart.isPending}
            onClick={() => addToCart.mutate(undefined, { onSuccess: () => navigate(ROUTES.CART) })}
          >
            {COMBO_DETAIL_COPY.addToCart}
          </Button>
        )}
      </S.Footer>
    </S.Page>
  );
}
