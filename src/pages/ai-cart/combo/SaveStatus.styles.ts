import styled, { css, keyframes } from 'styled-components';
import type { AutoSaveStatus } from '@/lib/autoSaver';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const dim = keyframes`
  to { opacity: 0.4; }
`;

const base = css`
  ${({ theme }) => theme.typography.body.s500};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  height: 1.25rem;
`;

export const Empty = styled.span`
  display: block;
  height: 1.25rem;
`;

export const Status = styled.span<{ $status: AutoSaveStatus; $settled?: boolean }>`
  ${base};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  ${({ $settled }) =>
    $settled &&
    css`
      opacity: 0.4;
    `};
  ${({ $status, $settled }) =>
    $status === 'saved' &&
    !$settled &&
    css`
      animation: ${dim} 0.3s ease 2s forwards;

      @media (prefers-reduced-motion: reduce) {
        animation: none;
        opacity: 0.4;
      }
    `};
`;

export const RetryButton = styled.button`
  ${base};
  color: ${({ theme }) => theme.colors.status.rd};
`;

export const Icon = styled.span<{ $status: AutoSaveStatus }>`
  display: inline-flex;

  svg {
    width: 0.875rem;
    height: 0.875rem;
    ${({ $status }) =>
      $status === 'saved' &&
      css`
        path {
          stroke-width: 2.5;
        }
      `};
    ${({ $status }) =>
      $status === 'saving' &&
      css`
        animation: ${spin} 0.9s linear infinite;

        @media (prefers-reduced-motion: reduce) {
          animation: none;
        }
      `};
  }
`;
