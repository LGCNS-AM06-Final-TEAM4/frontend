import { useCallback, useLayoutEffect, useState, type KeyboardEvent, type RefObject } from 'react';
import CartIcon from '@/assets/icons/cart.svg?react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartFillIcon from '@/assets/icons/heart-fill.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import ThumbsDownIcon from '@/assets/icons/thumbs-down.svg?react';
import UndoIcon from '@/assets/icons/undo.svg?react';
import type { HomeSwipeProduct } from '@/services/homeSwipeService';
import type { SwipeDirection } from '@/stores/useSwipeStore';
import { useSwipePhysics } from '../hooks/useSwipePhysics';
import * as S from './SwipeCardDeck.styles';

interface SwipeCardDeckProps {
  product: HomeSwipeProduct;
  hasNextCard: boolean;
  isWished: boolean;
  canUndo: boolean;
  highlightActions?: boolean;
  gestureDisabled?: boolean;
  wishButtonRef: RefObject<HTMLButtonElement | null>;
  undoButtonRef: RefObject<HTMLButtonElement | null>;
  dislikeButtonRef: RefObject<HTMLButtonElement | null>;
  onSwipeCommit: (direction: SwipeDirection) => void;
  onUndoClick: () => void;
  onDislikeClick: () => void;
  onWishToggle: () => void;
  onCartAdd: () => void;
  onProductOpen: (productId: string) => void;
}

const formatWon = (value: number) => `${value.toLocaleString('ko-KR')}원`;

export default function SwipeCardDeck({
  product,
  hasNextCard,
  isWished,
  canUndo,
  highlightActions = false,
  gestureDisabled = false,
  wishButtonRef,
  undoButtonRef,
  dislikeButtonRef,
  onSwipeCommit,
  onUndoClick,
  onDislikeClick,
  onWishToggle,
  onCartAdd,
  onProductOpen,
}: SwipeCardDeckProps) {
  const [photoState, setPhotoState] = useState({ productId: product.id, index: 0 });
  const photoCount = product.images.length;
  const photoIndex =
    photoState.productId === product.id && photoCount > 0
      ? Math.min(photoState.index, photoCount - 1)
      : 0;

  const handleCardTap = useCallback(
    (relativeX: number, target: EventTarget | null) => {
      if (target instanceof Element && target.closest('[data-drag-passthrough="true"]')) {
        onProductOpen(product.id);
        return;
      }
      if (photoCount <= 1) return;
      setPhotoState((prev) => {
        const current = prev.productId === product.id ? prev.index : 0;
        const next =
          relativeX < 0.35 ? Math.max(current - 1, 0) : Math.min(current + 1, photoCount - 1);
        return { productId: product.id, index: next };
      });
    },
    [onProductOpen, photoCount, product.id],
  );

  const {
    cardRef,
    behindRef,
    likeStampRef,
    dislikeStampRef,
    skipStampRef,
    fling,
    resetInstant,
    handlers,
  } = useSwipePhysics({
    disabled: gestureDisabled,
    onCommit: onSwipeCommit,
    onTap: handleCardTap,
  });

  useLayoutEffect(() => {
    resetInstant();
  }, [product.id, resetInstant]);

  const activePhoto = photoCount > 0 ? product.images[photoIndex] : null;
  const hasBrand = product.brand.length > 0;
  const hasRating = product.rating !== null;

  const handleCardKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (gestureDisabled || e.target !== e.currentTarget) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      fling('like');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      fling('dislike');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      fling('skip');
    }
  };

  return (
    <S.DeckStage>
      {hasNextCard && (
        <S.BehindSkeleton ref={behindRef} aria-hidden>
          <S.SkeletonBar $bottom="6.75rem" $right="77.78%" $height="0.75rem" />
          <S.SkeletonBar $bottom="4.875rem" $right="35.67%" $height="1.25rem" />
          <S.SkeletonBar $bottom="3.125rem" $right="61.99%" $height="1.125rem" />
        </S.BehindSkeleton>
      )}

      <S.LikeStamp ref={likeStampRef} aria-hidden>
        이런 거 더
      </S.LikeStamp>
      <S.DislikeStamp ref={dislikeStampRef} aria-hidden>
        이런 거 덜
      </S.DislikeStamp>
      <S.SkipStamp ref={skipStampRef} aria-hidden>
        넘기기
      </S.SkipStamp>

      <S.CardSurface
        ref={cardRef}
        tabIndex={0}
        aria-label={`${hasBrand ? `${product.brand} ` : ''}${product.name}, 오른쪽 화살표로 이런 거 더, 왼쪽으로 이런 거 덜, 위로 넘기기`}
        onKeyDown={handleCardKeyDown}
        {...handlers}
      >
        {activePhoto ? (
          <S.CardPhoto src={activePhoto} alt={product.name} draggable={false} />
        ) : (
          <S.ImagePlaceholder role="img" aria-label="상품 이미지 준비 중">
            이미지를 준비 중이에요
          </S.ImagePlaceholder>
        )}

        {photoCount > 1 && (
          <S.PhotoProgress aria-hidden>
            {product.images.map((_, index) => (
              <S.PhotoSegment key={`${product.id}-seg-${index}`} $active={index <= photoIndex} />
            ))}
          </S.PhotoProgress>
        )}

        {product.rankBadge && (
          <S.RankBadge>
            <S.RankLabel>{product.rankBadge.label}</S.RankLabel>
            <S.RankValue>{product.rankBadge.rank}</S.RankValue>
          </S.RankBadge>
        )}

        <S.WishButton
          ref={wishButtonRef}
          type="button"
          data-no-drag="true"
          $wished={isWished}
          aria-label={isWished ? '찜 해제' : '찜하기'}
          aria-pressed={isWished}
          onClick={onWishToggle}
        >
          {isWished ? <HeartFillIcon /> : <HeartIcon />}
        </S.WishButton>

        <S.BottomScrim>
          <S.InfoAreaButton
            type="button"
            data-drag-passthrough="true"
            aria-label={`${product.name} 상세 보기`}
            onClick={(e) => {
              // 포인터 탭은 useSwipePhysics onTap에서 처리하므로 키보드 활성화(detail===0)만 통과
              if (e.detail === 0) onProductOpen(product.id);
            }}
          >
            {(hasBrand || hasRating) && (
              <S.MetaRow>
                {hasBrand && (
                  <S.MetaText>{hasRating ? `${product.brand} /` : product.brand}</S.MetaText>
                )}
                {hasRating && (
                  <>
                    <S.StarWrap aria-hidden>
                      <StarIcon />
                    </S.StarWrap>
                    <S.MetaText>
                      {product.rating !== null ? product.rating.toFixed(1) : ''}
                      {product.reviewCount !== null ? ` (${product.reviewCount})` : ''}
                    </S.MetaText>
                  </>
                )}
              </S.MetaRow>
            )}
            <S.ProductName>{product.name}</S.ProductName>
            <S.PriceRow>
              {product.discountRate > 0 && <S.PriceStrong>{product.discountRate}%</S.PriceStrong>}
              <S.PriceStrong>{formatWon(product.price)}</S.PriceStrong>
              {product.originalPrice > product.price && (
                <S.OriginalPrice>{formatWon(product.originalPrice)}</S.OriginalPrice>
              )}
            </S.PriceRow>
          </S.InfoAreaButton>
        </S.BottomScrim>

        <S.DetailArrowButton
          type="button"
          data-no-drag="true"
          aria-label="상품 상세 페이지로 이동"
          onClick={() => onProductOpen(product.id)}
        >
          <ChevronRightIcon />
        </S.DetailArrowButton>
      </S.CardSurface>

      <S.ActionsBar>
        <S.CircleActionButton
          ref={undoButtonRef}
          type="button"
          data-no-drag="true"
          aria-label="직전 카드 되돌리기"
          aria-disabled={!canUndo}
          $dimmed={!canUndo && !highlightActions}
          disabled={!canUndo}
          onClick={onUndoClick}
        >
          <UndoIcon />
        </S.CircleActionButton>

        <S.CircleActionButton
          ref={dislikeButtonRef}
          type="button"
          data-no-drag="true"
          aria-label="싫어요"
          onClick={onDislikeClick}
        >
          <ThumbsDownIcon />
        </S.CircleActionButton>

        <S.CartActionButton
          type="button"
          data-no-drag="true"
          disabled={product.soldOut}
          onClick={onCartAdd}
        >
          <CartIcon />
          {product.soldOut ? '품절된 상품이에요' : '장바구니 담기'}
        </S.CartActionButton>
      </S.ActionsBar>
    </S.DeckStage>
  );
}
