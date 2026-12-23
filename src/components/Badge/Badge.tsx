import type { ReactNode } from 'react';
import * as S from './Badge.styles';

export type BadgeTone = 'dark' | 'lime' | 'primary';

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Badge({ tone = 'primary', icon, children, className }: BadgeProps) {
  return (
    <S.Badge $tone={tone} className={className}>
      {icon && <S.Icon aria-hidden>{icon}</S.Icon>}
      {children}
    </S.Badge>
  );
}
