import type { ComponentProps, ReactNode } from 'react';
import LockIcon from '@/assets/icons/lock.svg?react';
import SparkleIcon from '@/assets/icons/sparkle.svg?react';
import * as S from './Chip.styles';

export type ChipState = 'default' | 'selected' | 'soft' | 'locked' | 'danger' | 'assumed';
export type ChipSize = 'M' | 'S';

interface ChipProps extends ComponentProps<'button'> {
  state?: ChipState;
  size?: ChipSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const stateIcon: Partial<Record<ChipState, ReactNode>> = {
  locked: <LockIcon />,
  danger: <S.Dot />,
  assumed: <SparkleIcon />,
};

export default function Chip({
  state = 'default',
  size = 'M',
  leadingIcon,
  trailingIcon,
  type = 'button',
  children,
  ...rest
}: ChipProps) {
  return (
    <S.Chip
      type={type}
      $state={state}
      $size={size}
      $leading={!!stateIcon[state] || !!leadingIcon}
      $trailing={!!trailingIcon}
      aria-pressed={state === 'selected'}
      aria-disabled={state === 'locked' || undefined}
      {...rest}
    >
      {stateIcon[state] && <S.Icon $size={size}>{stateIcon[state]}</S.Icon>}
      {leadingIcon && <S.Icon $size={size}>{leadingIcon}</S.Icon>}
      {children}
      {trailingIcon && <S.Icon $size={size}>{trailingIcon}</S.Icon>}
    </S.Chip>
  );
}
