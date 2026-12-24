import { Outlet } from 'react-router';
import NavBar from '@/components/NavBar';
import { useCartCountSync } from '@/hooks/useCartCountSync';
import * as S from './TabLayout.styles';

export default function TabLayout() {
  useCartCountSync();

  return (
    <S.Wrapper>
      <S.Content>
        <Outlet />
      </S.Content>
      <NavBar />
    </S.Wrapper>
  );
}
