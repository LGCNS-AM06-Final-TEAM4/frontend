import { createBrowserRouter, Navigate } from 'react-router';
import PageLoading from '@/components/PageLoading';
import { ROUTES } from '@/constants/routes';
import Layout, { TabLayout } from '@/layout';
import AiCart from '@/pages/ai-cart/AiCart';
import AiCartCombo from '@/pages/ai-cart/AiCartCombo';
import AiCartConfirm from '@/pages/ai-cart/AiCartConfirm';
import AiCartDone from '@/pages/ai-cart/AiCartDone';
import AiCartEvents from '@/pages/ai-cart/AiCartEvents';
import AiCartListening from '@/pages/ai-cart/AiCartListening';
import Cart from '@/pages/cart/Cart';
import Community from '@/pages/community/Community';
import NotFound from '@/pages/error/NotFound';
import ServerError, { RouteErrorBoundary } from '@/pages/error/ServerError';
import Home from '@/pages/home/Home';
import LoadingAnswer from '@/pages/loading-answer/LoadingAnswer';
import Login from '@/pages/login/Login';
import MyPage from '@/pages/mypage/MyPage';
import Onboarding from '@/pages/onboarding/Onboarding';
import OnboardingAllergy from '@/pages/onboarding/steps/OnboardingAllergy';
import OnboardingDislike from '@/pages/onboarding/steps/OnboardingDislike';
import OnboardingDone from '@/pages/onboarding/steps/OnboardingDone';
import OnboardingHousehold from '@/pages/onboarding/steps/OnboardingHousehold';
import OnboardingTaste from '@/pages/onboarding/steps/OnboardingTaste';
import OnboardingType from '@/pages/onboarding/steps/OnboardingType';
import OrderComplete from '@/pages/orders/OrderComplete';

export const router = createBrowserRouter([
  {
    path: ROUTES.ROOT,
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to={ROUTES.HOME} replace /> },
      { path: ROUTES.LOGIN, element: <Login /> },
      {
        path: ROUTES.ONBOARDING,
        children: [
          { index: true, element: <Navigate to={ROUTES.ONBOARDING_TYPE} replace /> },
          { path: 'type', element: <OnboardingType /> },
          { path: 'allergy', element: <OnboardingAllergy /> },
          { path: 'dislike', element: <OnboardingDislike /> },
          { path: 'household', element: <OnboardingHousehold /> },
          { path: 'taste', element: <OnboardingTaste /> },
          { path: 'done', element: <OnboardingDone /> },
          { path: '*', element: <Onboarding /> },
        ],
      },
      {
        element: <TabLayout />,
        children: [
          { path: ROUTES.HOME, element: <Home /> },
          { path: ROUTES.COMMUNITY, element: <Community /> },
          { path: ROUTES.AI_CART, element: <AiCart /> },
          { path: ROUTES.CART, element: <Cart /> },
          { path: ROUTES.MYPAGE, element: <MyPage /> },
          ...(import.meta.env.DEV
            ? [
                {
                  path: '/test',
                  lazy: () => import('@/pages/test/route'),
                  HydrateFallback: PageLoading,
                },
              ]
            : []),
        ],
      },
      { path: ROUTES.AI_CART_LISTENING, element: <AiCartListening /> },
      { path: ROUTES.AI_CART_CONFIRM, element: <AiCartConfirm /> },
      { path: ROUTES.AI_CART_EVENTS, element: <AiCartEvents /> },
      { path: ROUTES.AI_CART_COMBO, element: <AiCartCombo /> },
      { path: ROUTES.AI_CART_DONE, element: <AiCartDone /> },
      { path: ROUTES.LOADING_ANSWER, element: <LoadingAnswer /> },
      { path: ROUTES.LOADING, element: <PageLoading /> },
      { path: ROUTES.ERROR, element: <ServerError /> },
      { path: ROUTES.ORDER_COMPLETE, element: <OrderComplete /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
