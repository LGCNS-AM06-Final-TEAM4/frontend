import { Navigate, useLocation, useNavigate } from 'react-router';
import CompleteScreen from '@/components/CompleteScreen';
import { ROUTES } from '@/constants/routes';
import { CART_ADDED_COPY as COPY } from '@/constants/order';

interface CartAddedState {
  title?: string;
  count?: number;
}

export default function AiCartDone() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: CartAddedState | null };

  if (!state?.title || state.count === undefined) return <Navigate to={ROUTES.CART} replace />;

  return (
    <CompleteScreen
      pose="basket"
      heroHeight="31.875rem"
      title={COPY.title}
      description={COPY.description(state.title, state.count)}
      actionLabel={COPY.action}
      onAction={() => navigate(ROUTES.CART, { replace: true })}
    />
  );
}
