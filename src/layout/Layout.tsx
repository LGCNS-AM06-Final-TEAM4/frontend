import { Outlet } from 'react-router';
import { Toaster } from '@/components/Toast';
import { MOBILE_MEDIA_QUERY } from '@/constants/layout';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import * as S from './Layout.styles';
import MobileOnlyNotice from './MobileOnlyNotice';

export default function Layout() {
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);

  if (!isMobile) return <MobileOnlyNotice />;

  return (
    <S.Container>
      <Outlet />
      <Toaster />
    </S.Container>
  );
}
