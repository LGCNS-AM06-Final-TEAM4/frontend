import styled from 'styled-components';

export const Header = styled.header<{ $transparent?: boolean }>`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3.5rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
  background-color: ${({ theme, $transparent }) =>
    $transparent ? 'transparent' : theme.colors.grayScale.white};
  transition: transform 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const BackButton = styled.button`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.body.xl500};
  position: absolute;
  left: 50%;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
  transform: translateX(-50%);
`;

export const Right = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;
