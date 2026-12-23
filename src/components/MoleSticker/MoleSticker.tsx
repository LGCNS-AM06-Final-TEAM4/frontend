import basket from '@/assets/images/mole/basket.webp';
import chef from '@/assets/images/mole/chef.webp';
import cool from '@/assets/images/mole/cool.webp';
import detective from '@/assets/images/mole/detective.webp';
import excited from '@/assets/images/mole/excited.webp';
import happy from '@/assets/images/mole/happy.webp';
import idea from '@/assets/images/mole/idea.webp';
import idle from '@/assets/images/mole/idle.webp';
import love from '@/assets/images/mole/love.webp';
import sleep from '@/assets/images/mole/sleep.webp';
import surprised from '@/assets/images/mole/surprised.webp';
import wink from '@/assets/images/mole/wink.webp';
import * as S from './MoleSticker.styles';

const POSES = {
  idle,
  happy,
  wink,
  surprised,
  detective,
  idea,
  basket,
  chef,
  love,
  cool,
  sleep,
  excited,
} as const;

export type MolePose = keyof typeof POSES;

interface MoleStickerProps {
  pose: MolePose;
  width: string;
  aspectRatio?: string;
  className?: string;
}

export default function MoleSticker({ pose, width, aspectRatio, className }: MoleStickerProps) {
  return (
    <S.Image
      src={POSES[pose]}
      alt=""
      aria-hidden
      $width={width}
      $aspectRatio={aspectRatio}
      className={className}
    />
  );
}
