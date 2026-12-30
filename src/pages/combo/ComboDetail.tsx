import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import BookmarkIcon from '@/assets/icons/bookmark.svg?react';
import ThumbsUpFillIcon from '@/assets/icons/thumbs-up-fill.svg?react';
import ThumbsUpIcon from '@/assets/icons/thumbs-up.svg?react';
import TrashIcon from '@/assets/icons/trash.svg?react';
import defaultAvatar from '@/assets/images/mole/default-avatar.webp';
import Button from '@/components/Button';
import ComboImage from '@/components/ComboImage';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import PageLoading from '@/components/PageLoading';
import SoldOutBadge from '@/components/SoldOutBadge';
import TopBar from '@/components/TopBar';
import {
  COMBO_DELETE_COPY,
  COMBO_DETAIL_COPY,
  COMBO_DETAIL_TOAST_COPY,
} from '@/constants/comboDetail';
import { ROUTES } from '@/constants/routes';
import { useToastAbove } from '@/hooks/useToastAbove';
import { ApiError, queryKeys } from '@/lib';
import NotFound from '@/pages/error/NotFound';
import {
  addComboDetailToCart,
  deleteComboDetail,
  getComboDetail,
  toComboSourceType,
  setComboBookmark,
  setComboLike,
  sumComboDetail,
  type ComboDetail as ComboDetailData,
} from '@/services/comboDetailService';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import { hasPreviousHistory } from '@/utils/history';
import { pickFallbackImage } from '@/utils/comboImage';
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
  const location = useLocation();
  const fromMyCombos = (location.state as { fromMyCombos?: boolean } | null)?.fromMyCombos === true;
  const [searchParams] = useSearchParams();
  const deleteFails = import.meta.env.DEV && searchParams.get('mock') === 'delete-error';
  const sourceType = toComboSourceType(searchParams.get('type'));
  const qc = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deletedRef = useRef(false);
  const queryKey = [...queryKeys.comboDetail.detail(comboId), sourceType];
  const {
    data: combo,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => getComboDetail(comboId, sourceType),
  });
  const footerRef = useRef<HTMLDivElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  useToastAbove(footerRef, cartButtonRef, !!combo);

  const patch = (next: Partial<ComboDetailData>) =>
    qc.setQueryData<ComboDetailData>(queryKey, (prev) => prev && { ...prev, ...next });

  const likeKey = [...queryKey, 'like'];
  const bookmarkKey = [...queryKey, 'bookmark'];
  const cartKey = [...queryKey, 'cart'];
  const removeKey = [...queryKey, 'remove'];
  const isIdle = (mutationKey: unknown[]) => qc.isMutating({ mutationKey }) === 0;

  const like = useMutation({
    mutationKey: likeKey,
    mutationFn: (liked: boolean) => setComboLike(comboId, liked),
    onMutate: async (liked) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<ComboDetailData>(queryKey);
      if (prev && prev.liked !== liked) {
        patch({ liked, likeCount: prev.likeCount + (liked ? 1 : -1) });
      }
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
    onSuccess: (result) => patch(result),
    onError: (_error, _bookmarked, prev) => {
      if (prev !== undefined) patch({ bookmarked: prev });
      toast(COMBO_DETAIL_TOAST_COPY.bookmarkFailed, { type: 'danger' });
    },
  });

  const addToCart = useMutation({
    mutationKey: cartKey,
    mutationFn: () => addComboDetailToCart(comboId, sourceType),
    onSuccess: (result) => {
      if (result) useCartStore.getState().setCount(result.cartCount);
      void qc.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: () => toast(COMBO_DETAIL_TOAST_COPY.addToCartFailed, { type: 'danger' }),
  });

  const remove = useMutation({
    mutationKey: removeKey,
    mutationFn: (id: string) => deleteComboDetail(id, { fail: deleteFails, type: sourceType }),
    onSuccess: (_result, id) => {
      void qc.invalidateQueries({
        queryKey: queryKeys.comboDetail.detail(id),
        refetchType: 'none',
      });
      void qc.invalidateQueries({ queryKey: queryKeys.myCombos.all });
    },
  });

  const confirmDelete = () =>
    isIdle(removeKey) &&
    remove.mutate(comboId, {
      onSuccess: () => {
        deletedRef.current = true;
        setDeleteOpen(false);
      },
      onError: () => {
        setDeleteOpen(false);
        toast(COMBO_DETAIL_TOAST_COPY.deleteFailed, { type: 'danger' });
      },
    });

  const leaveAfterDelete = () => {
    if (!deletedRef.current) return;
    if (fromMyCombos && hasPreviousHistory()) navigate(-1);
    else navigate(ROUTES.MY_PICKLIST, { replace: true });
    qc.removeQueries({ queryKey });
    toast(COMBO_DETAIL_TOAST_COPY.deleted, { type: 'deleted' });
  };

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

  const { title, image, isMine, saved, shared, paidAt, author, intro, hashtags, items } = combo;
  const { likeCount, liked, bookmarked } = combo;
  const canShare = isMine && !!paidAt && !shared;
  const soldOutCount = items.filter(({ soldOut }) => soldOut).length;
  const paidDate = paidAt ? formatMonthDay(paidAt) : '';

  return (
    <S.Page>
      <TopBar
        background="gray"
        onBack={onBack}
        right={
          isMine ? (
            saved !== false && (
              <S.Remove aria-label={COMBO_DETAIL_COPY.remove} onClick={() => setDeleteOpen(true)}>
                <TrashIcon aria-hidden />
              </S.Remove>
            )
          ) : (
            <S.Bookmark
              $on={bookmarked}
              aria-label={COMBO_DETAIL_COPY.bookmark}
              aria-pressed={bookmarked}
              onClick={() =>
                isIdle(bookmarkKey) &&
                bookmark.mutate(!bookmarked, {
                  onSuccess: (result) =>
                    result.bookmarked &&
                    toast(COMBO_DETAIL_TOAST_COPY.bookmarked, { type: 'saved' }),
                })
              }
            >
              <BookmarkIcon aria-hidden />
            </S.Bookmark>
          )
        }
      />
      <S.Content>
        <S.Hero>
          <ComboImage src={image} fallbackSrc={pickFallbackImage(items)} />
        </S.Hero>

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
            {items.map(({ id, productId, name, price, quantity, image: thumb, soldOut }) => (
              <li key={id}>
                {/* TODO: 상품 상세 화면(P-01)이 생기면 ROUTES 경로로 교체 */}
                <S.Item to={`/product/${productId}`}>
                  <S.Thumb $dimmed={!!soldOut}>{thumb && <img src={thumb} alt="" />}</S.Thumb>
                  <S.ItemText $dimmed={!!soldOut}>
                    <strong>{name}</strong>
                    <span>{formatPrice(price)}</span>
                  </S.ItemText>
                  {soldOut ? <SoldOutBadge /> : <S.Quantity>{quantity}개</S.Quantity>}
                </S.Item>
              </li>
            ))}
          </S.ItemList>
          <S.Total>
            <span>{COMBO_DETAIL_COPY.total}</span>
            <strong>{formatPrice(sumComboDetail(items))}</strong>
          </S.Total>
          {soldOutCount > 0 && (
            <S.SoldOutNote>{COMBO_DETAIL_COPY.soldOutExcluded(soldOutCount)}</S.SoldOutNote>
          )}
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
            onClick={() =>
              isIdle(cartKey) &&
              addToCart.mutate(undefined, { onSuccess: () => navigate(ROUTES.CART) })
            }
          >
            {COMBO_DETAIL_COPY.addToCart}
          </Button>
        )}
      </S.Footer>
      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={COMBO_DELETE_COPY.title}
        description={
          shared
            ? COMBO_DELETE_COPY.shared
            : paidAt
              ? COMBO_DELETE_COPY.paid
              : COMBO_DELETE_COPY.created
        }
        cancelLabel={COMBO_DELETE_COPY.cancel}
        confirmLabel={COMBO_DELETE_COPY.confirm}
        danger
        pending={remove.isPending}
        onAfterClose={leaveAfterDelete}
        onConfirm={confirmDelete}
      />
    </S.Page>
  );
}
