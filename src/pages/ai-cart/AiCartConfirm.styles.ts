import styled, { keyframes } from 'styled-components';

export { CloseButton, Mole, MoleBox, Status, StatusTitle } from './AiCartListening.styles';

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

export const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.section`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s16};
`;

export const Transcript = styled.p`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Dots = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  padding-top: ${({ theme }) => theme.spacing.s24};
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

export const Orb = styled.img`
  align-self: center;
  width: 10rem;
  height: 10rem;
  mix-blend-mode: darken;
`;

export const Hint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  padding: ${({ theme }) => theme.spacing.s8} 0 max(1.5rem, env(safe-area-inset-bottom));
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  text-align: center;
`;
