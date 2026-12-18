import * as Dialog from '@radix-ui/react-dialog';
import styled, { css } from 'styled-components';

type Placement = 'above' | 'below';
type Align = 'start' | 'center' | 'end';

export const Root = styled(Dialog.Content)`
  position: fixed;
  inset: 0;
  z-index: 300;

  &:focus {
    outline: none;
  }
`;

export const HiddenTitle = styled(Dialog.Title)`
  position: absolute;
  width: 0.0625rem;
  height: 0.0625rem;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export const Dim = styled.div`
  position: absolute;
  inset: 0;
  background-color: ${({ theme }) => theme.colors.transparency.bk65};
`;

export const Hole = styled.div`
  position: absolute;
  pointer-events: none;
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: 0 0 0 999rem ${({ theme }) => theme.colors.transparency.bk65};
`;

export const Ring = styled.div`
  position: absolute;
  pointer-events: none;
  border: 0.125rem dashed ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
`;

const alignStyles: Record<Align, ReturnType<typeof css>> = {
  start: css`
    align-items: flex-start;
    transform: translateX(-0.1875rem);
  `,
  center: css`
    align-items: center;
    transform: translateX(-50%);
  `,
  end: css`
    align-items: flex-end;
    transform: translateX(calc(-100% + 0.1875rem));
  `,
};

export const Label = styled.div<{ $placement: Placement; $align: Align }>`
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  filter: drop-shadow(0 0.0625rem 0.1875rem rgb(0 0 0 / 45%));
  ${({ $align }) => alignStyles[$align]};
`;

export const Text = styled.p`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  white-space: nowrap;
`;

export const Lead = styled.span`
  ${({ theme }) => theme.typography.body.l500};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Keyword = styled.span`
  ${({ theme }) => theme.typography.body.l600};
  color: ${({ theme }) => theme.colors.accent.lm};
`;

export const Pointer = styled.span<{ $placement: Placement }>`
  display: flex;
  flex-direction: ${({ $placement }) => ($placement === 'above' ? 'column' : 'column-reverse')};
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  width: 0.375rem;

  &::before {
    height: 1.25rem;
    content: '';
    border-left: 0.125rem dashed ${({ theme }) => theme.colors.grayScale.white};
  }

  &::after {
    width: 0.375rem;
    height: 0.375rem;
    content: '';
    background-color: ${({ theme }) => theme.colors.grayScale.white};
    border-radius: ${({ theme }) => theme.radius.full};
  }
`;

export const Nav = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.spacing.s24};
  bottom: calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom));
  left: ${({ theme }) => theme.spacing.s24};
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3rem;
`;

export const Step = styled.span`
  ${({ theme }) => theme.typography.body.l500};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
`;

export const NextButton = styled.div`
  width: 7.5rem;
`;
