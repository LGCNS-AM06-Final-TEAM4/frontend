import * as S from './Skeleton.styles';

export type SkeletonShape = 'line' | 'box' | 'circle';

interface SkeletonProps {
  shape?: SkeletonShape;
  width?: string;
  height?: string;
  className?: string;
}

const DEFAULT_SIZE: Record<SkeletonShape, { width: string; height: string }> = {
  line: { width: '10rem', height: '0.75rem' },
  box: { width: '10rem', height: '7.5rem' },
  circle: { width: '2.5rem', height: '2.5rem' },
};

export default function Skeleton({ shape = 'line', width, height, className }: SkeletonProps) {
  return (
    <S.Skeleton
      aria-hidden
      className={className}
      $shape={shape}
      $width={width ?? DEFAULT_SIZE[shape].width}
      $height={height ?? DEFAULT_SIZE[shape].height}
    />
  );
}
