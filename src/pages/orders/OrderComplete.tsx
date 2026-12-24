import { useLocation, useNavigate } from 'react-router';
import CompleteScreen from '@/components/CompleteScreen';
import { ROUTES } from '@/constants/routes';
import { ORDER_COMPLETE_COPY, type OrderKind } from '@/constants/order';

export default function OrderComplete() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { kind?: OrderKind } | null };
  const copy = ORDER_COMPLETE_COPY[state?.kind ?? 'general'];

  return (
    <CompleteScreen
      pose="cool"
      heroHeight="32.3125rem"
      title={copy.title}
      description={copy.description}
      actionLabel={copy.action}
      // TODO: 나만의 조합, 주문 상세 화면이 생기면 각 경로로 교체
      onAction={() => navigate(ROUTES.MYPAGE, { replace: true })}
    />
  );
}
