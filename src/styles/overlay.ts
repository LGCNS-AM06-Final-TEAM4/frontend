import { css, keyframes } from 'styled-components';

export const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const popIn = keyframes`
  from { opacity: 0; transform: translate(-50%, -48%) scale(0.96); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
`;

export const dimOverlay = css`
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: ${({ theme }) => theme.colors.transparency.bk50};
  animation: ${fadeIn} 0.2s ease;
`;

export const centerDialog = css`
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 100;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  transform: translate(-50%, -50%);
  animation: ${popIn} 0.2s ease;

  &:focus {
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
