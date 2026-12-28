import type { Options } from 'canvas-confetti';
import { useEffect, useRef } from 'react';
import heroDots from '@/assets/images/deco/hero-dots.svg';
import toneCircle240 from '@/assets/images/deco/tone-circle-240.svg';
import toneCircle260 from '@/assets/images/deco/tone-circle-260.svg';
import Button from '@/components/Button';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import * as S from './CompleteScreen.styles';

const CONFETTI_COLORS = ['#E6FF12', '#FFFFFF', '#EEEDFD', '#F2A69A'];
const BURST_DELAY_MS = 250;

const burstFrom = async (origin: { x: number; y: number }) => {
  const { default: confetti } = await import('canvas-confetti');
  const base: Options = {
    origin,
    colors: CONFETTI_COLORS,
    shapes: ['square', 'circle'],
    scalar: 1.4,
    ticks: 260,
    gravity: 1.1,
    disableForReducedMotion: true,
  };
  void confetti({ ...base, particleCount: 70, spread: 80, startVelocity: 48 });
  void confetti({ ...base, particleCount: 30, angle: 60, spread: 55, startVelocity: 40 });
  void confetti({ ...base, particleCount: 30, angle: 120, spread: 55, startVelocity: 40 });
};

const resetConfetti = () => {
  void import('canvas-confetti').then(({ default: confetti }) => confetti.reset());
};

interface CompleteScreenProps {
  pose: MolePose;
  heroHeight: string;
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
}

export default function CompleteScreen({
  pose,
  heroHeight,
  title,
  description,
  actionLabel,
  onAction,
}: CompleteScreenProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      void burstFrom({
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      });
    }, BURST_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      resetConfetti();
    };
  }, []);

  return (
    <S.Page>
      <S.Hero $height={heroHeight}>
        <S.Decorations aria-hidden>
          <S.ToneCircle
            src={toneCircle240}
            alt=""
            $size="20rem"
            $top="1.75rem"
            $left="-8.9375rem"
            $drift={{ x: '4.5rem', y: '3rem', duration: '5s', delay: '0s' }}
          />
          <S.ToneCircle
            src={toneCircle260}
            alt=""
            $size="21.25rem"
            $top="-9.375rem"
            $left="9.3125rem"
            $drift={{ x: '-4rem', y: '4.5rem', duration: '6.5s', delay: '-2s' }}
          />
          <S.ToneCircle
            src={toneCircle260}
            alt=""
            $size="21.25rem"
            $top="14.25rem"
            $left="9.875rem"
            $drift={{ x: '-4.5rem', y: '-3.5rem', duration: '5.5s', delay: '-4s' }}
          />
        </S.Decorations>
        <S.Stage ref={stageRef}>
          <S.MoleMotion>
            <MoleSticker pose={pose} width="15.1625rem" aspectRatio="243 / 209.5" />
          </S.MoleMotion>
        </S.Stage>
        <S.Dots src={heroDots} alt="" aria-hidden />
      </S.Hero>
      <S.Text $delay="0.25s">
        <S.Title>{title}</S.Title>
        {description && <S.Description>{description}</S.Description>}
      </S.Text>
      <S.Footer $delay="0.45s">
        <Button variant="secondary" fullWidth onClick={onAction}>
          {actionLabel}
        </Button>
      </S.Footer>
    </S.Page>
  );
}
