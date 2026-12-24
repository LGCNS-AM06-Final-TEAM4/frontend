import type { ComponentProps } from 'react';
import * as S from './IconButton.styles';

export type IconButtonSize = 'M' | 'S';

interface IconButtonProps extends ComponentProps<'button'> {
  'aria-label': string;
  size?: IconButtonSize;
}

export default function IconButton({ size = 'S', type = 'button', ...rest }: IconButtonProps) {
  return <S.IconButton type={type} $size={size} {...rest} />;
}
