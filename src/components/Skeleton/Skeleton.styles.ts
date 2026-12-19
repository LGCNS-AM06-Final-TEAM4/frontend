import styled, { keyframes } from 'styled-components';
import type { SkeletonShape } from './Skeleton';

const shimmer = keyframes`
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
`;

export const Skeleton = styled.span<{ $shape: SkeletonShape; $width: string; $height: string }>`
  display: block;
  flex-shrink: 0;
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height};
  background: linear-gradient(
      90deg,
      ${({ theme }) => theme.colors.grayScale.gy200} 25%,
      ${({ theme }) => theme.colors.grayScale.gy100} 50%,
      ${({ theme }) => theme.colors.grayScale.gy200} 75%
    )
    0 0 / 200% 100%;
  border-radius: ${({ theme, $shape }) => ($shape === 'box' ? theme.radius.r16 : theme.radius.full)};
  animation: ${shimmer} 1.2s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
