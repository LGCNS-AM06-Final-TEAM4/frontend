import { useEffect, useRef } from 'react';
import ThumbsUpIcon from '@/assets/icons/thumbs-up.svg?react';
import { MOCK_POPULAR_COMBOS } from '@/mocks/aiCart';
import * as S from './AiCart.styles';

const AUTO_SLIDE_INTERVAL = 3000;

export default function PopularCarousel() {
  const trackRef = useRef<HTMLUListElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      const track = trackRef.current;
      const card = track?.firstElementChild as HTMLElement | null;
      if (!track || !card || pausedRef.current) return;

      const step = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + step, behavior: 'smooth' });
    }, AUTO_SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, []);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  return (
    <S.Track
      ref={trackRef}
      onPointerDown={pause}
      onPointerUp={resume}
      onPointerCancel={resume}
      onPointerLeave={resume}
    >
      {MOCK_POPULAR_COMBOS.map(({ id, title, likes, image }) => (
        <S.ComboThumb key={id}>
          {image ? <S.ComboImage src={image} alt="" /> : <S.ComboImagePlaceholder aria-hidden />}
          <S.ComboInfo>
            <S.ComboTitle>{title}</S.ComboTitle>
            <S.ComboLikes>
              <ThumbsUpIcon aria-hidden />
              <span aria-label={`좋아요 ${likes}개`}>{likes}</span>
            </S.ComboLikes>
          </S.ComboInfo>
        </S.ComboThumb>
      ))}
    </S.Track>
  );
}
