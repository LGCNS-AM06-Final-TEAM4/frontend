import { useLocation } from 'react-router';
import styled from 'styled-components';

interface PagePlaceholderProps {
  title: string;
}

export default function PagePlaceholder({ title }: PagePlaceholderProps) {
  const { pathname } = useLocation();

  return (
    <Wrapper>
      <Title>{title}</Title>
      <Path>{pathname}</Path>
    </Wrapper>
  );
}

const Wrapper = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
`;

const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h2};
`;

const Path = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
