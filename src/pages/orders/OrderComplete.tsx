import { Navigate, useLocation, useNavigate } from 'react-router';
import CompleteScreen from '@/components/CompleteScreen';
import { ROUTES } from '@/constants/routes';
import { ORDER_COMPLETE_COPY, type OrderKind } from '@/constants/order';

export default function OrderComplete() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { kind?: OrderKind } | null };

  // TODO: 주문 조회 API 나오면 orderId로 결제 완료 여부와 주문 종류 확인
  if (!state?.kind) return <Navigate to={ROUTES.HOME} replace />;
  const copy = ORDER_COMPLETE_COPY[state.kind];

  return (
    <CompleteScreen
      pose="cool"
      heroHeight="32.3125rem"
      title={copy.title}
      description={copy.description}
      actionLabel={copy.action}
      // TODO: 주문 상세 화면이 생기면 general도 그 경로로 교체
      onAction={() =>
        navigate(state.kind === 'combo' ? ROUTES.MY_PICKLIST : ROUTES.MYPAGE, { replace: true })
      }
    />
  );
}
