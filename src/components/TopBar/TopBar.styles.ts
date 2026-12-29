import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Header = styled.header<{ $transparent?: boolean; $background: 'white' | 'gray' }>`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3.5rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
  background-color: ${({ theme, $transparent, $background }) =>
    $transparent
      ? 'transparent'
      : $background === 'gray'
        ? theme.colors.grayScale.gy50
        : theme.colors.grayScale.white};
  transition: transform 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const BackButton = styled(IconButton)<{ $onImage: boolean }>`
  color: ${({ theme, $onImage }) =>
    $onImage ? theme.colors.grayScale.white : theme.colors.grayScale.gy800};
`;

export const Title = styled.h1<{ $onImage: boolean }>`
  ${({ theme }) => theme.typography.body.xl500};
  position: absolute;
  left: 50%;
  color: ${({ theme, $onImage }) =>
    $onImage ? theme.colors.grayScale.white : theme.colors.grayScale.gy800};
  white-space: nowrap;
  transform: translateX(-50%);
`;

export const Right = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;
