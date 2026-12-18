// 화면명세서 route 기준, 동적 경로는 generatePath로 채움
export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  ONBOARDING: '/onboarding',
  HOME: '/home',
  AI_CART: '/ai-cart',
  AI_CART_LISTENING: '/ai-cart/listening',
  AI_CART_CONFIRM: '/ai-cart/confirm',
  AI_CART_EVENTS: '/ai-cart/events',
  AI_CART_COMBO: '/ai-cart/combos/:comboId',
  AI_CART_DONE: '/ai-cart/done',
  LOADING_ANSWER: '/loading-answer',
  CART: '/cart',
  COMMUNITY: '/community',
  MYPAGE: '/mypage',
  ORDER_COMPLETE: '/orders/:orderId/complete',
} as const;
