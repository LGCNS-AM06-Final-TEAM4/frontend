import * as S from './DotIndicator.styles';

interface DotIndicatorProps {
  count: number;
  activeIndex: number;
  className?: string;
}

export default function DotIndicator({ count, activeIndex, className }: DotIndicatorProps) {
  return (
    <S.Dots aria-hidden className={className}>
      {Array.from({ length: count }, (_, index) => (
        <S.Dot key={index} $active={index === activeIndex} />
      ))}
    </S.Dots>
  );
}
