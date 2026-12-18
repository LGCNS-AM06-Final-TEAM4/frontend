import { Link } from 'react-router';
import styled from 'styled-components';
import { ROUTES } from '@/constants/routes';

export default function NotFound() {
  return (
    <Wrapper>
      <Title>페이지를 찾을 수 없어요</Title>
      <HomeLink to={ROUTES.HOME}>홈으로 가기</HomeLink>
    </Wrapper>
  );
}

const Wrapper = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.s16};
  min-height: 100dvh;
`;

const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h4};
`;

const HomeLink = styled(Link)`
  ${({ theme }) => theme.typography.body.m500};
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};
`;
