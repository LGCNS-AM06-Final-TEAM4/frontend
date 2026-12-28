import { useRef, useState } from 'react';
import BackIcon from '@/assets/icons/back.svg?react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import DotIndicator from '@/components/DotIndicator';
import * as S from '../ProductDetail.styles';

interface ProductDetailHeroProps {
  name: string;
  imageUrls: string[];
  dimmed: boolean;
}

export default function ProductDetailHero({ name, imageUrls, dimmed }: ProductDetailHeroProps) {
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  // 버튼으로 넘기는 동안 지나가는 스크롤 위치가 index를 되돌리지 않게 함
  const isMovingRef = useRef(false);
  const count = imageUrls.length;

  const handOver = () => void (isMovingRef.current = false);
  const moveTo = (next: number) => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left = next * (trackRef.current?.clientWidth ?? 0);
    isMovingRef.current = true;
    setIndex(next);
    trackRef.current?.scrollTo({ left, behavior: isReduced ? 'auto' : 'smooth' });
  };

  return (
    <S.Hero>
      {count === 0 && <S.HeroEmpty>이미지를 준비 중이에요</S.HeroEmpty>}
      <S.HeroTrack
        ref={trackRef}
        $dimmed={dimmed}
        onPointerDown={handOver}
        onWheel={handOver}
        onKeyDown={handOver}
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => {
          if (!isMovingRef.current && clientWidth > 0)
            setIndex(Math.min(count - 1, Math.max(0, Math.round(scrollLeft / clientWidth))));
        }}
      >
        {imageUrls.map((url, i) => (
          <img key={`${i}-${url}`} src={url} alt={count > 1 ? `${name} ${i + 1}/${count}` : name} />
        ))}
      </S.HeroTrack>
      {count > 1 && <S.HeroDots as={DotIndicator} count={count} activeIndex={index} />}
      {index > 0 && (
        <S.HeroNavButton $side="left" aria-label="이전 사진" onClick={() => moveTo(index - 1)}>
          <BackIcon />
        </S.HeroNavButton>
      )}
      {index < count - 1 && (
        <S.HeroNavButton $side="right" aria-label="다음 사진" onClick={() => moveTo(index + 1)}>
          <ChevronRightIcon />
        </S.HeroNavButton>
      )}
    </S.Hero>
  );
}
