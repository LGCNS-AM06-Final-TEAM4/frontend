import styled, { css } from 'styled-components';
import type { BadgeTone } from './Badge';

const toneStyles = {
  dark: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  `,
  lime: css`
    color: ${({ theme }) => theme.colors.grayScale.black};
    background-color: ${({ theme }) => theme.colors.accent.lm};
  `,
  primary: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  `,
};

export const Badge = styled.span<{ $tone: BadgeTone }>`
  ${({ theme }) => theme.typography.body.m600};
  position: relative;
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} 0.75rem;
  border-radius: ${({ theme }) => theme.radius.full};
  -webkit-backdrop-filter: blur(0.375rem);
  backdrop-filter: blur(0.375rem);
  ${({ $tone }) => toneStyles[$tone]};
`;

export const Icon = styled.span`
  display: inline-flex;

  svg {
    width: 1rem;
    height: 1rem;
  }
`;
