import * as Dialog from '@radix-ui/react-dialog';
import styled, { keyframes } from 'styled-components';

const popIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.92) translateY(0.5rem);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
`;

export const FullscreenContent = styled(Dialog.Content)`
  position: fixed;
  inset: 0;
  z-index: 300;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 2.5rem ${({ theme }) => theme.spacing.s24}
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom));
  background-color: ${({ theme }) => theme.colors.transparency.bk85};

  &:focus {
    outline: none;
  }
`;

export const CelebrationCenter = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  justify-content: center;
  width: 100%;
  animation: ${popIn} 280ms cubic-bezier(0.22, 1, 0.36, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const MoleStage = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16.5rem;
  height: 12.5rem;
`;

export const Sparkle = styled.img<{
  $top: string;
  $left?: string;
  $right?: string;
  $size: string;
}>`
  position: absolute;
  top: ${({ $top }) => $top};
  right: ${({ $right }) => $right ?? 'auto'};
  left: ${({ $left }) => $left ?? 'auto'};
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  pointer-events: none;
`;

export const MessageBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  text-align: center;
`;

export const Title = styled(Dialog.Title)`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Description = styled(Dialog.Description)`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.white};
  white-space: pre-line;
`;

export const FooterActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
`;

export const BubbleAnchor = styled.div`
  position: fixed;
  z-index: 1;
`;
