import styled, { css } from 'styled-components';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 100dvh;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const MyRequest = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24} 0;
`;

export const Bubble = styled.p`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s8}
    ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.25rem 0.375rem 1.25rem 1.25rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const BubbleText = styled.span`
  ${({ theme }) => theme.typography.body.m500};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Avatar = styled.img`
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 0;
  overflow: hidden;
`;

export const Orb = styled.img`
  flex-shrink: 0;
  width: 19.3125rem;
  height: 19.3125rem;
  mix-blend-mode: darken;
`;

export const TextFrame = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  text-align: center;
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Steps = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export type StepState = 'done' | 'current' | 'pending';

export const Step = styled.li<{ $state: StepState }>`
  ${({ theme, $state }) =>
    $state === 'pending' ? theme.typography.body.l400 : theme.typography.body.l500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  color: ${({ theme, $state }) =>
    $state === 'pending' ? theme.colors.grayScale.gy400 : theme.colors.grayScale.gy800};
`;

const markStyles = {
  done: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  `,
  current: css`
    background-color: ${({ theme }) => theme.colors.primary.pp100};

    &::after {
      width: 0.5rem;
      height: 0.5rem;
      content: '';
      background-color: ${({ theme }) => theme.colors.primary.pp500};
      border-radius: ${({ theme }) => theme.radius.full};
    }
  `,
  pending: css`
    background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  `,
};

export const StepMark = styled.span<{ $state: StepState }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.375rem;
  height: 1.375rem;
  border-radius: ${({ theme }) => theme.radius.full};
  ${({ $state }) => markStyles[$state]};

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;
