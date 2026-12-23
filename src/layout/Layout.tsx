import { Suspense } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import ErrorBoundary from '@/components/ErrorBoundary';
import PageLoading from '@/components/PageLoading';
import { Toaster } from '@/components/Toast';
import { MOBILE_MEDIA_QUERY } from '@/constants/layout';
import { ROUTES } from '@/constants/routes';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import ServerError from '@/pages/error/ServerError';
import * as S from './Layout.styles';
import MobileOnlyNotice from './MobileOnlyNotice';

export default function Layout() {
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);
  const location = useLocation();
  const navigate = useNavigate();

  if (!isMobile) return <MobileOnlyNotice />;

  return (
    <S.Container>
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            resetKeys={[location.key]}
            onReset={reset}
            fallback={({ resetErrorBoundary }) => (
              <ServerError
                onRetry={resetErrorBoundary}
                onGoHome={() => {
                  resetErrorBoundary();
                  navigate(ROUTES.HOME, { replace: true });
                }}
              />
            )}
          >
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
      <Toaster />
    </S.Container>
  );
}
