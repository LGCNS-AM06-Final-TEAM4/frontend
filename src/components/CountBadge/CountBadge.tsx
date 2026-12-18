import * as S from './CountBadge.styles';

interface CountBadgeProps {
  count: number;
  className?: string;
}

export default function CountBadge({ count, className }: CountBadgeProps) {
  if (count <= 0) return null;

  return <S.Badge className={className}>{count > 99 ? '99+' : count}</S.Badge>;
}
