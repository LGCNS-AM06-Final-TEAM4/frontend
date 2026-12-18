import { Outlet } from 'react-router';
import NavBar from '@/components/NavBar';
import * as S from './TabLayout.styles';

export default function TabLayout() {
  return (
    <S.Wrapper>
      <S.Content>
        <Outlet />
      </S.Content>
      <NavBar />
    </S.Wrapper>
  );
}
