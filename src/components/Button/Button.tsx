import type { ButtonHTMLAttributes, ReactNode } from 'react';
import * as S from './Button.styles';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'dark' | 'danger';
export type ButtonSize = 'L' | 'M';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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
      {icon && <S.Icon>{icon}</S.Icon>}
      {children}
    </S.Button>
  );
}
