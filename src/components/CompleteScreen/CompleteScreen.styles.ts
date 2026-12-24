import styled, { css, keyframes } from 'styled-components';

const drift = keyframes`
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }

  50% {
    transform: translate(var(--drift-x), var(--drift-y)) scale(1.2);
  }
`;

const popIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(1.5rem) scale(0.85);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const bob = keyframes`
  0%, 100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-0.375rem);
  }
`;

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.75rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const reducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export interface Drift {
  x: string;
  y: string;
  duration: string;
  delay: string;
}

export const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Hero = styled.section<{ $height: string }>`
  position: relative;
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  height: ${({ $height }) => $height};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 0 0 2rem 2rem;

  &::before {
    position: absolute;
    right: 0;
    bottom: 100%;
    left: 0;
    height: env(safe-area-inset-top);
    content: '';
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Decorations = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
`;

export const ToneCircle = styled.img<{
  $size: string;
  $top: string;
  $left: string;
  $drift: Drift;
}>`
  --drift-x: ${({ $drift }) => $drift.x};
  --drift-y: ${({ $drift }) => $drift.y};

  position: absolute;
  top: ${({ $top }) => $top};
  left: ${({ $left }) => $left};
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  max-width: none;
  animation: ${drift} ${({ $drift }) => $drift.duration} ease-in-out ${({ $drift }) => $drift.delay}
    infinite;
  ${reducedMotion};
`;

export const MoleMotion = styled.div`
  animation:
    ${popIn} 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both,
    ${bob} 3.2s ease-in-out 0.6s infinite;
  ${reducedMotion};
`;

export const Stage = styled.div`
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
`;

export const Dots = styled.img`
  position: relative;
  width: 2.125rem;
  height: 1.875rem;
`;

export const Text = styled.div<{ $delay: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 0;
  text-align: center;
  animation: ${fadeUp} 0.4s ease-out ${({ $delay }) => $delay} both;
  ${reducedMotion};
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Description = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Footer = styled.footer<{ $delay: string }>`
  margin-top: auto;
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    max(1.5rem, env(safe-area-inset-bottom));
  animation: ${fadeUp} 0.4s ease-out ${({ $delay }) => $delay} both;
  ${reducedMotion};
`;
