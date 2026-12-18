import styled, { css, type DefaultTheme } from 'styled-components';
import type { ButtonSize, ButtonVariant } from './Button';

const variantStyles = (theme: DefaultTheme) => ({
  primary: css`
    color: ${theme.colors.grayScale.white};
    background-color: ${theme.colors.primary.pp500};
    box-shadow: ${theme.dropShadow.dsBrand};
  `,
  secondary: css`
    color: ${theme.colors.grayScale.gy800};
    background-color: ${theme.colors.grayScale.white};
    box-shadow: ${theme.dropShadow.ds200};
  `,
  tertiary: css`
    color: ${theme.colors.grayScale.gy800};
    background-color: ${theme.colors.grayScale.gy100};
  `,
  dark: css`
    color: ${theme.colors.grayScale.white};
    background-color: ${theme.colors.grayScale.gy800};
  `,
  // Figma에서 rd 8% 투명도
  danger: css`
    color: ${theme.colors.status.rd};
    background-color: color-mix(in srgb, ${theme.colors.status.rd} 8%, transparent);
  `,
});

const sizeStyles = (theme: DefaultTheme) => ({
  // L 라운드 14px는 토큰 없음
  L: css`
    ${theme.typography.body.xl600};
    height: 3.5rem;
    border-radius: 0.875rem;
  `,
  M: css`
    ${theme.typography.body.l600};
    height: 3rem;
    border-radius: ${theme.radius.r12};
  `,
});

export const Button = styled.button<{
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth: boolean;
}>`
  display: inline-flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
  padding: 0 ${({ theme }) => theme.spacing.s24};
  white-space: nowrap;
  ${({ theme, $variant }) => variantStyles(theme)[$variant]};
  ${({ theme, $size }) => sizeStyles(theme)[$size]};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const Icon = styled.span`
  display: inline-flex;

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;
