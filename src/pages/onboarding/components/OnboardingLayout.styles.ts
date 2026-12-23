import styled from 'styled-components';

export const Page = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow-x: clip;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const DecoCircle = styled.img`
  position: absolute;
  top: -9.375rem;
  right: -9.375rem;
  z-index: 0;
  width: 22.5rem;
  height: 22.5rem;
  max-width: none;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
`;

export const Header = styled.header`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3.25rem;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24};
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-left: -0.125rem;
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

  &:active {
    opacity: 0.65;
    transform: scale(0.94);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const BackSpacer = styled.span`
  display: inline-block;
  width: 2.75rem;
  height: 2.75rem;
  margin-left: -0.125rem;
`;

export const StepCounter = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  font-variant-numeric: tabular-nums;
`;

export const ProgressWrapper = styled.div`
  position: relative;
  z-index: 1;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s8};
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 0.25rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: 0.125rem;
`;

export const ProgressFill = styled.div<{ $percent: number }>`
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 0.125rem;
  transition: width 260ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Content = styled.main<{ $bottomPadding: string }>`
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24}
    ${({ $bottomPadding }) => $bottomPadding};
`;

export const TitleRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h1};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.black};
  white-space: pre-line;
`;

export const MoleWrapper = styled.div`
  flex-shrink: 0;
`;

export const Subtitle = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  white-space: pre-line;
`;

export const Footer = styled.footer`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  padding: ${({ theme }) => theme.spacing.s24}
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-right))
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom))
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-left));
  background: linear-gradient(
    to bottom,
    rgb(245 245 247 / 0%) 0%,
    ${({ theme }) => theme.colors.grayScale.gy50} 40%,
    ${({ theme }) => theme.colors.grayScale.gy50} 100%
  );
`;
