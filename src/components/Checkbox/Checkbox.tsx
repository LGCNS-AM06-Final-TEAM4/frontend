import type { ComponentProps } from 'react';
import CheckIcon from '@/assets/icons/check.svg?react';
import * as S from './Checkbox.styles';

export type CheckboxState = boolean | 'mixed';

interface CheckboxProps extends Omit<ComponentProps<'button'>, 'onChange' | 'onClick'> {
  'aria-label': string;
  checked: CheckboxState;
  onChange: (checked: boolean) => void;
}

export default function Checkbox({ checked, onChange, type = 'button', ...rest }: CheckboxProps) {
  return (
    <S.Checkbox
      {...rest}
      type={type}
      role="checkbox"
      aria-checked={checked}
      $on={checked !== false}
      onClick={() => onChange(checked !== true)}
    >
      {checked === true && <CheckIcon aria-hidden />}
      {checked === 'mixed' && <S.Partial aria-hidden />}
    </S.Checkbox>
  );
}
