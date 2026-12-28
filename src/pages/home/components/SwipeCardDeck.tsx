import { useLayoutEffect, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import CartIcon from '@/assets/icons/cart.svg?react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartFillIcon from '@/assets/icons/heart-fill.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import StarIcon from '@/assets/icons/star-fill.svg?react';
import ThumbsDownIcon from '@/assets/icons/thumbs-down.svg?react';
import UndoIcon from '@/assets/icons/undo.svg?react';
import Skeleton from '@/components/Skeleton';
import { queryKeys } from '@/lib/queryKeys';
import type { HomeSession, HomeSwipeProduct } from '@/services/homeSwipeService';
import type { RecommendationOrigin } from '@/services/productService';
import type { SwipeDirection } from '@/stores/useSwipeStore';
import { useSwipePhysics } from '../hooks/useSwipePhysics';
import type { HomeTargetKey } from './HomeOverlays';

const won = (v: number) => `${v.toLocaleString('ko-KR')}원`;
const BTN = { type: 'button', 'data-no-drag': 'true' } as const;
const KEY_DIR: Record<string, SwipeDirection> = {
  ArrowRight: 'like',
  ArrowLeft: 'dislike',
  ArrowUp: 'skip',
};
const STAMPS: Array<[SwipeDirection, string]> = [
  ['like', '이런 거 더'],
  ['dislike', '이런 거 덜'],
  ['skip', '넘기기'],
];
const BEHIND_BARS = [
  { bottom: '6.75rem', right: '77.78%', height: '0.75rem' },
  { bottom: '4.875rem', right: '35.67%', height: '1.25rem' },
  { bottom: '3.125rem', right: '61.99%', height: '1.125rem' },
];

export function SwipeCardSkeleton() {
  return (
    <div className="deck" aria-label="추천 상품을 불러오는 중">
      <Skeleton className="sk-card" shape="box" width="100%" height="100%" />
      <div className="actions" style={{ opacity: 0.7 }}>
        <Skeleton shape="circle" width="3.5rem" height="3.5rem" />
        <Skeleton shape="circle" width="3.5rem" height="3.5rem" />
        <Skeleton className="sk-cart" shape="box" width="100%" height="3.5rem" />
      </div>
    </div>
  );
}

export default function SwipeCardDeck(props: {
  product: HomeSwipeProduct;
  hasNextCard: boolean;
  canUndo: boolean;
  highlightActions?: boolean;
  gestureDisabled?: boolean;
  setTargetRef: (key: HomeTargetKey) => (el: HTMLButtonElement | null) => void;
  onSwipeCommit: (direction: SwipeDirection) => void;
  onUndoClick: () => void;
  onDislikeClick: () => void;
  onWishToggle: () => void;
  onCartAdd: () => void;
}) {
  const {
    product: p,
    hasNextCard,
    canUndo,
    highlightActions,
    gestureDisabled,
    setTargetRef: ref,
  } = props;
  const nav = useNavigate();
  const qc = useQueryClient();
  const [photo, setPhoto] = useState({ id: p.id, idx: 0 });
  const count = p.images.length;
  const idx = photo.id === p.id && count > 0 ? Math.min(photo.idx, count - 1) : 0;
  const open = () => {
    const session = qc.getQueryData<HomeSession>(queryKeys.home.session());
    // 추천 이유는 내 취향 카드에서 들어간 상세에서만 조회함
    const state: RecommendationOrigin | undefined =
      session?.mode === 'PERSONAL' && p.cardToken
        ? {
            fromHomePersonal: true,
            sessionId: session.sessionId,
            snapshotVersion: session.snapshotVersion,
            cardToken: p.cardToken,
          }
        : undefined;
    void nav(`/product/${encodeURIComponent(p.id)}`, { state });
  };

  const { bind, fling, resetInstant, handlers } = useSwipePhysics({
    disabled: gestureDisabled,
    onCommit: props.onSwipeCommit,
    onTap: (rx, target) => {
      if (target instanceof Element && target.closest('[data-drag-passthrough="true"]'))
        return open();
      if (count <= 1) return;
      setPhoto((s) => ({
        id: p.id,
        idx: Math.max(0, Math.min((s.id === p.id ? s.idx : 0) + (rx < 0.35 ? -1 : 1), count - 1)),
      }));
    },
  });
  useLayoutEffect(() => resetInstant(), [p.id, resetInstant]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const dir = !gestureDisabled && e.target === e.currentTarget ? KEY_DIR[e.key] : null;
    if (!dir) return;
    e.preventDefault();
    fling(dir);
  };

  const label = `${p.brand ? `${p.brand} ` : ''}${p.name}, 오른쪽 화살표로 이런 거 더, 왼쪽으로 이런 거 덜, 위로 넘기기`;
  const rb = p.rankBadge;
  return (
    <div className="deck">
      {hasNextCard && (
        <div ref={bind('behind')} className="behind" aria-hidden>
          {BEHIND_BARS.map((bar) => (
            <div key={bar.bottom} style={bar} />
          ))}
        </div>
      )}
      {STAMPS.map(([k, text]) => (
        <div key={k} ref={bind(k)} className={`stamp ${k}`} aria-hidden>
          {text}
        </div>
      ))}

      <article
        ref={bind('card')}
        className="card"
        tabIndex={0}
        aria-label={label}
        onKeyDown={onKeyDown}
        {...handlers}
      >
        {count > 0 ? (
          <img src={p.images[idx]} alt={p.name} draggable={false} />
        ) : (
          <div className="placeholder" role="img" aria-label="상품 이미지 준비 중">
            이미지를 준비 중이에요
          </div>
        )}
        {count > 1 && (
          <div className="progress" aria-hidden>
            {p.images.map((_, i) => (
              <span key={`${p.id}-${i}`} data-active={i <= idx} />
            ))}
          </div>
        )}
        {rb && (
          <div className="badge">
            <span>{rb.label}</span>
            <span>{rb.rank}</span>
          </div>
        )}
        <button
          {...BTN}
          ref={ref('wish')}
          className="wish"
          data-wished={p.isWished}
          aria-label={p.isWished ? '찜 해제' : '찜하기'}
          aria-pressed={p.isWished}
          onClick={props.onWishToggle}
        >
          {p.isWished ? <HeartFillIcon /> : <HeartIcon />}
        </button>

        <div className="scrim">
          <button
            className="info"
            type="button"
            data-drag-passthrough="true"
            aria-label={`${p.name} 상세 보기`}
            onClick={(e) => e.detail === 0 && open()}
          >
            {(p.brand || p.rating !== null) && (
              <div className="meta">
                {p.brand && <span>{p.rating !== null ? `${p.brand} /` : p.brand}</span>}
                {p.rating !== null && (
                  <>
                    <StarIcon width={14} height={14} aria-hidden />
                    <span>
                      {p.rating.toFixed(1)}
                      {p.reviewCount !== null ? ` (${p.reviewCount})` : ''}
                    </span>
                  </>
                )}
              </div>
            )}
            <h2>{p.name}</h2>
            <div className="price">
              {p.discountRate > 0 && <strong>{p.discountRate}%</strong>}
              <strong>{won(p.price)}</strong>
              {p.originalPrice > p.price && <del>{won(p.originalPrice)}</del>}
            </div>
          </button>
        </div>
        <button
          {...BTN}
          className="detail-arrow"
          aria-label="상품 상세 페이지로 이동"
          onClick={open}
        >
          <ChevronRightIcon />
        </button>
      </article>

      <div className="actions">
        <button
          {...BTN}
          ref={ref('undo')}
          className="circle"
          data-dimmed={!canUndo && !highlightActions}
          aria-label="직전 카드 되돌리기"
          aria-disabled={!canUndo}
          disabled={!canUndo}
          onClick={props.onUndoClick}
        >
          <UndoIcon />
        </button>
        <button
          {...BTN}
          ref={ref('dislike')}
          className="circle"
          aria-label="싫어요"
          onClick={() => {
            // 날아가던 카드가 있으면 먼저 확정해 시트 대상과 섞이지 않게 함
            resetInstant();
            props.onDislikeClick();
          }}
        >
          <ThumbsDownIcon />
        </button>
        <button {...BTN} className="cart-btn" disabled={p.soldOut} onClick={props.onCartAdd}>
          <CartIcon />
          {p.soldOut ? '품절된 상품이에요' : '장바구니 담기'}
        </button>
      </div>
    </div>
  );
}
