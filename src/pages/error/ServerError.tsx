import type { ReactNode } from 'react';
import { isRouteErrorResponse, useInRouterContext, useNavigate, useRouteError } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import TextButton from '@/components/TextButton';
import TopBar from '@/components/TopBar';
import { ROUTES } from '@/constants/routes';
import * as S from './ErrorScreen.styles';
import NotFound from './NotFound';

interface ServerErrorProps {
  onRetry?: () => void;
  onGoHome?: () => void;
  onBack?: () => void;
}

const hasPreviousHistory = () => {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx > 0 : window.history.length > 1;
};

function ServerErrorView({
  header,
  onRetry,
  onGoHome,
}: {
  header: ReactNode;
  onRetry: () => void;
  onGoHome: () => void;
}) {
  return (
    <S.Wrapper>
      {header}
      <S.Content role="alert">
        <S.Halo>
          <MoleSticker pose="surprised" width="8.25rem" />
        </S.Halo>
        <S.Title>잠시 문제가 생겼어요</S.Title>
        <S.Description>
          일시적인 오류예요
          <br />
          잠시 후 다시 시도해 주세요
        </S.Description>
      </S.Content>
      <S.Footer>
        <Button fullWidth onClick={onRetry}>
          다시 시도
        </Button>
        <TextButton onClick={onGoHome}>홈으로</TextButton>
      </S.Footer>
    </S.Wrapper>
  );
}

function RouterServerError({ onRetry, onGoHome, onBack }: ServerErrorProps) {
  const navigate = useNavigate();
  const handleGoHome = onGoHome ?? (() => navigate(ROUTES.HOME, { replace: true }));
  const handleBack = onBack ?? (() => (hasPreviousHistory() ? navigate(-1) : handleGoHome()));

  return (
    <ServerErrorView
      header={<TopBar transparent hideOnScroll={false} onBack={handleBack} />}
      onRetry={onRetry ?? (() => window.location.reload())}
      onGoHome={handleGoHome}
    />
  );
}

export default function ServerError(props: ServerErrorProps) {
  const inRouter = useInRouterContext();
  if (inRouter) return <RouterServerError {...props} />;

  const handleGoHome = props.onGoHome ?? (() => window.location.assign(ROUTES.HOME));
  const handleBack =
    props.onBack ?? (() => (window.history.length > 1 ? window.history.back() : handleGoHome()));

  return (
    <ServerErrorView
      header={
        <S.FallbackHeader>
          <S.FallbackBackButton type="button" aria-label="뒤로 가기" onClick={handleBack}>
            <BackIcon />
          </S.FallbackBackButton>
        </S.FallbackHeader>
      }
      onRetry={props.onRetry ?? (() => window.location.reload())}
      onGoHome={handleGoHome}
    />
  );
}

export function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound />;
  }

  return (
    <ServerError
      onRetry={() => window.location.reload()}
      onGoHome={() => navigate(ROUTES.HOME, { replace: true })}
    />
  );
}
