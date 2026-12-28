import styled, { css, keyframes } from 'styled-components';
import CheckIcon from '@/assets/icons/check.svg?react';
import TrashIcon from '@/assets/icons/trash.svg?react';
import type { ToastType } from '@/stores/useToastStore';

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(0.75rem); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Region = styled.div`
  position: fixed;
  right: ${({ theme }) => theme.spacing.s24};
  left: ${({ theme }) => theme.spacing.s24};
  z-index: 200;
  pointer-events: none;
`;

export const Toast = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-height: 3.25rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s8}
    ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  pointer-events: auto;
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: ${({ theme }) => theme.radius.r16};
  box-shadow: ${({ theme }) => theme.dropShadow.ds400};
  animation: ${slideUp} 0.25s ease;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const Icon = styled.span<{ $type: ToastType }>`
  ${({ theme }) => theme.typography.body.m600};
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme, $type }) =>
    $type === 'danger' ? theme.colors.grayScale.white : theme.colors.grayScale.gy800};
  background-color: ${({ theme, $type }) =>
    $type === 'danger' ? theme.colors.status.rd : theme.colors.accent.lm};
  border-radius: ${({ theme }) => theme.radius.full};
`;

const smallIcon = css`
  width: 1rem;
  height: 1rem;

  path {
    stroke-width: 2.25;
  }
`;

export const Check = styled(CheckIcon)`
  ${smallIcon}
`;

export const Trash = styled(TrashIcon)`
  ${smallIcon}
`;

export const Message = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  flex: 1;
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Action = styled.button`
  ${({ theme }) => theme.typography.body.m600};
  flex-shrink: 0;
  height: 2.25rem;
  padding: 0 0.75rem;
  color: ${({ theme }) => theme.colors.accent.lm};
  background-color: ${({ theme }) => theme.colors.transparency.wt16};
  border-radius: ${({ theme }) => theme.radius.r8};
`;
