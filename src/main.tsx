import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { QueryClientProvider, QueryErrorResetBoundary } from '@tanstack/react-query';
import { ThemeProvider } from 'styled-components';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ROUTES } from '@/constants/routes';
import { queryClient } from '@/lib';
import ServerError from '@/pages/error/ServerError';
import { router } from '@/router';
import { GlobalStyle } from '@/styles/global';
import { theme } from '@/styles/theme';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary
              onReset={reset}
              fallback={({ resetErrorBoundary }) => (
                <ServerError
                  onRetry={resetErrorBoundary}
                  onGoHome={() => {
                    resetErrorBoundary();
                    window.location.assign(ROUTES.HOME);
                  }}
                />
              )}
            >
              <RouterProvider router={router} />
            </ErrorBoundary>
          )}
        </QueryErrorResetBoundary>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
