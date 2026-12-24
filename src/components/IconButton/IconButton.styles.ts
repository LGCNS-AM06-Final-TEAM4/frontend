import styled from 'styled-components';
import type { IconButtonSize } from './IconButton';

export const IconButton = styled.button<{ $size: IconButtonSize }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ $size }) => ($size === 'M' ? '2.75rem' : '1.5rem')};
  height: ${({ $size }) => ($size === 'M' ? '2.75rem' : '1.5rem')};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  border-radius: ${({ theme }) => theme.radius.full};
  transition:
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 120ms cubic-bezier(0.23, 1, 0.32, 1);

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:active:not(:disabled) {
    opacity: 0.65;
    transform: scale(0.94);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
