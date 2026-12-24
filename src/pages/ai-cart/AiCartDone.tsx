import { useLocation, useNavigate } from 'react-router';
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
  const description =
    state?.title && state.count !== undefined
      ? COPY.description(state.title, state.count)
      : undefined;

  return (
    <CompleteScreen
      pose="basket"
      heroHeight="31.875rem"
      title={COPY.title}
      description={description}
      actionLabel={COPY.action}
      onAction={() => navigate(ROUTES.CART, { replace: true })}
    />
  );
}
