import type { ComponentProps, ReactNode } from 'react';
import * as S from './Button.styles';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'dark' | 'danger';
export type ButtonSize = 'L' | 'M' | 'S';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export default function Button({
  variant = 'primary',
  size = 'L',
  icon,
  fullWidth = false,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <S.Button type={type} $variant={variant} $size={size} $fullWidth={fullWidth} {...rest}>
      {icon && <S.Icon $size={size}>{icon}</S.Icon>}
      {children}
    </S.Button>
  );
}
