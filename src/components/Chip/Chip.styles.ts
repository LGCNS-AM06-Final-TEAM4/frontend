import styled, { css, type DefaultTheme } from 'styled-components';
import type { ChipSize, ChipState } from './Chip';

const stateStyles = (theme: DefaultTheme) => ({
  default: css`
    color: ${theme.colors.grayScale.gy800};
    background-color: ${theme.colors.grayScale.white};
    box-shadow: ${theme.dropShadow.ds100};
  `,
  selected: css`
    color: ${theme.colors.grayScale.white};
    background-color: ${theme.colors.primary.pp500};
  `,
  soft: css`
    color: ${theme.colors.primary.pp500};
    background-color: ${theme.colors.primary.pp100};
  `,
  locked: css`
    color: ${theme.colors.grayScale.gy400};
    cursor: not-allowed;
    background-color: ${theme.colors.grayScale.gy50};
  `,
  danger: css`
    gap: ${theme.spacing.s8};
    color: ${theme.colors.grayScale.gy800};
    background-color: color-mix(in srgb, ${theme.colors.status.rd} 8%, transparent);
  `,
  assumed: css`
    color: ${theme.colors.grayScale.gy800};
    background-color: ${theme.colors.accent.lm};
  `,
});

const isBold = (state: ChipState) => state === 'selected' || state === 'soft';

export const Chip = styled.button<{ $state: ChipState; $size: ChipSize }>`
  display: inline-flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  height: ${({ $size }) => ($size === 'M' ? '2.25rem' : '2rem')};
  padding: 0 ${({ theme, $size }) => ($size === 'M' ? theme.spacing.s16 : '0.75rem')};
  white-space: nowrap;
  border-radius: ${({ theme }) => theme.radius.full};
  ${({ theme, $size, $state }) =>
    $size === 'M'
      ? isBold($state)
        ? theme.typography.body.m600
        : theme.typography.body.m500
      : isBold($state)
        ? theme.typography.body.s600
        : theme.typography.body.s500};
  ${({ theme, $state }) => stateStyles(theme)[$state]};
`;

export const Icon = styled.span<{ $size: ChipSize }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  svg {
    width: ${({ $size }) => ($size === 'M' ? '1rem' : '0.875rem')};
    height: ${({ $size }) => ($size === 'M' ? '1rem' : '0.875rem')};
  }
`;

export const Dot = styled.span`
  width: 0.375rem;
  height: 0.375rem;
  background-color: ${({ theme }) => theme.colors.status.rd};
  border-radius: ${({ theme }) => theme.radius.full};
`;
