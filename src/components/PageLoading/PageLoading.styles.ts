import styled, { keyframes } from 'styled-components';

const dotPulse = keyframes`
  0%, 80%, 100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-0.25rem);
  }
`;

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100dvh;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  padding: 0 ${({ theme }) => theme.spacing.s24};
  text-align: center;
`;

export const Halo = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 10rem;
  height: 10rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h2};
  padding-top: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Dots = styled.span`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: flex-end;
  justify-content: center;
  width: 2.875rem;
  height: 2.125rem;
`;

export const Dot = styled.span<{ $delay: string }>`
  width: 0.625rem;
  height: 0.625rem;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};
  animation: ${dotPulse} 1.2s ease-in-out ${({ $delay }) => $delay} infinite;

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    animation: none;
  }
`;
