import type { ReactNode } from 'react';
import HeartIcon from '@/assets/icons/heart.svg?react';
import SparkleIcon from '@/assets/icons/sparkle.svg?react';
import StarIcon from '@/assets/icons/star.svg?react';
import type { ConceptPick } from '@/services/aiEventService';
import * as S from './AiCartEvents.styles';

const PICKS: Record<ConceptPick, { label: string; icon?: ReactNode }> = {
  dudu: { label: '두두픽' },
  season: { label: '시즌픽', icon: <SparkleIcon /> },
  custom: { label: '나에게 맞춤', icon: <HeartIcon /> },
  classic: { label: '정석픽', icon: <StarIcon /> },
};

export default function PickBadge({ pick }: { pick: ConceptPick }) {
  const { label, icon } = PICKS[pick];

  return (
    <S.Badge $pick={pick}>
      {pick === 'dudu' ? (
        <S.BadgeMole pose="detective" width="2.125rem" aspectRatio="34 / 29.31" />
      ) : (
        <S.BadgeIcon aria-hidden>{icon}</S.BadgeIcon>
      )}
      {label}
    </S.Badge>
  );
}
