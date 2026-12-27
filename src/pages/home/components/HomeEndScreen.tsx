import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import { ROUTES } from '@/constants/routes';
import { homeSwipeQueries, type HomeEndPreview } from '@/services/homeSwipeService';
import * as S from './HomeViews.styles';

const COPY = {
  filled: '넘긴 카드로 취향을 더 알게 됐어요\n새 추천이 준비되면 다시 보여드릴게요',
  empty: '마음에 드는 게 없었나요?\nAI에게 말로 찾아달라고 해보세요',
  unknown: '장바구니 상태를 확인하지 못했어요\n잠시 후 다시 확인해 주세요',
} as const;

export default function HomeEndScreen({
  preview,
  thumbnails,
  onGoHome,
}: {
  preview?: HomeEndPreview;
  thumbnails: string[];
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
        <h2>추천 카드는 여기까지</h2>
        <p>{!isPending && COPY[kind]}</p>
        <S.Summary $radius={24}>
          <S.SummaryRow>
            <span>오늘 본 카드</span>
            <span>
              {isPending ? <Skeleton width="2.5rem" /> : data ? `${data.viewedCount}장` : '-'}
            </span>
          </S.SummaryRow>
          <S.SummaryRow>
            <span>장바구니에 담은 상품</span>
            <span>
              {!!added && thumbnails.length > 0 && (
                <S.Thumbs aria-hidden>
                  {thumbnails.slice(0, Math.min(3, added)).map((src, i) => (
                    <img key={i} src={src} alt="" />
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
            장바구니 상태 다시 확인
          </Button>
        ) : (
          <Button fullWidth onClick={() => nav(kind === 'filled' ? ROUTES.CART : ROUTES.AI_CART)}>
            {kind === 'filled' ? '장바구니 보기' : 'AI 장보기'}
          </Button>
        )}
        <TextButton tone="onLight" onClick={onGoHome}>
          홈으로 이동
        </TextButton>
      </S.EndActions>
    </S.End>
  );
}
