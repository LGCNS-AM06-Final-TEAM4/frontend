import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import { HOME_END_COPY as COPY } from '@/constants/homeViews';
import { ROUTES } from '@/constants/routes';
import { homeSwipeQueries, type HomeEndPreview } from '@/services/homeSwipeService';
import * as S from './HomeViews.styles';

export default function HomeEndScreen({
  preview,
  thumbnails,
  onGoHome,
}: {
  preview?: HomeEndPreview;
  thumbnails: { productId: string; imageUrl: string }[];
  onGoHome: () => void;
}) {
  const nav = useNavigate();
  const { data, isPending, isFetching, refetch } = useQuery(homeSwipeQueries.summary(preview));
  // 주문 서비스가 늦으면 null로 오므로 0개로 보지 않고 다시 확인하게 함
  const current = data?.currentCartCount ?? null;
  const kind = current === null ? 'unknown' : current > 0 ? 'filled' : 'empty';
  const added = data?.cartAddedCount ?? null;

  return (
    <S.End aria-label="추천 탐색 종료" aria-busy={isPending}>
      <S.EndBody>
        <S.Halo>
          <MoleSticker pose="sleep" width="7rem" />
        </S.Halo>
        <h2>{COPY.title}</h2>
        <p>{!isPending && COPY[kind].description}</p>
        <S.Summary $radius={24}>
          <S.SummaryRow>
            <span>{COPY.viewed}</span>
            <span>
              {isPending ? <Skeleton width="2.5rem" /> : data ? `${data.viewedCount}장` : '-'}
            </span>
          </S.SummaryRow>
          <S.SummaryRow>
            <span>{COPY.cartAdded}</span>
            <span>
              {!!added && thumbnails.length > 0 && (
                <S.Thumbs aria-hidden>
                  {thumbnails.slice(0, Math.min(3, added)).map(({ productId, imageUrl }) => (
                    <img key={productId} src={imageUrl} alt="" />
                  ))}
                </S.Thumbs>
              )}
              {isPending ? (
                <Skeleton width="2.5rem" />
              ) : (
                <S.CartCount $filled={!!added}>{added === null ? '-' : `${added}개`}</S.CartCount>
              )}
            </span>
          </S.SummaryRow>
        </S.Summary>
      </S.EndBody>
      <S.EndActions>
        {isPending ? (
          <Skeleton shape="box" width="100%" height="3.5rem" />
        ) : kind === 'unknown' ? (
          <Button fullWidth disabled={isFetching} onClick={() => void refetch()}>
            {COPY.unknown.action}
          </Button>
        ) : (
          <Button fullWidth onClick={() => nav(kind === 'filled' ? ROUTES.CART : ROUTES.AI_CART)}>
            {COPY[kind].action}
          </Button>
        )}
        <TextButton tone="onLight" onClick={onGoHome}>
          {COPY.goHome}
        </TextButton>
      </S.EndActions>
    </S.End>
  );
}
