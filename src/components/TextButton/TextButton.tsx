import type { ComponentProps } from 'react';
import * as S from './TextButton.styles';

interface TextButtonProps extends ComponentProps<'button'> {
  tone?: 'onLight' | 'onDark';
}

export default function TextButton({
  tone = 'onLight',
  type = 'button',
  ...rest
}: TextButtonProps) {
  return <S.TextButton type={type} $tone={tone} {...rest} />;
}
