import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import TopBar from '@/components/TopBar';
import { ROUTES } from '@/constants/routes';
import * as S from './ErrorScreen.styles';

function hasPreviousHistory(): boolean {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  if (typeof idx === 'number') return idx > 0;
  return window.history.length > 1;
}

export default function NotFound() {
  const navigate = useNavigate();

  const handleGoHome = () => navigate(ROUTES.HOME, { replace: true });
  const handleBack = () => {
    if (hasPreviousHistory()) {
      navigate(-1);
      return;
    }
    handleGoHome();
  };

  return (
    <S.Wrapper>
      <TopBar transparent hideOnScroll={false} onBack={handleBack} />
      <S.Content>
        <S.Halo>
          <MoleSticker pose="detective" width="8.25rem" />
        </S.Halo>
        <S.Title>페이지를 찾을 수 없어요</S.Title>
        <S.Description>
          주소가 바뀌었거나
          <br />더 이상 볼 수 없는 페이지예요
        </S.Description>
      </S.Content>
      <S.Footer>
        <Button fullWidth onClick={handleGoHome}>
          홈으로
        </Button>
      </S.Footer>
    </S.Wrapper>
  );
}
