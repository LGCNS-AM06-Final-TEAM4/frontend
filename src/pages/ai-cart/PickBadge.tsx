import type { ReactNode } from 'react';
import HeartIcon from '@/assets/icons/heart.svg?react';
import SparkleIcon from '@/assets/icons/sparkle.svg?react';
import StarIcon from '@/assets/icons/star.svg?react';
import Badge, { type BadgeTone } from '@/components/Badge';
import type { ConceptPick } from '@/services/aiEventService';
import * as S from './AiCartEvents.styles';

const PICKS: Record<ConceptPick, { label: string; tone: BadgeTone; icon?: ReactNode }> = {
  dudu: { label: '두두픽', tone: 'dark' },
  season: { label: '시즌픽', tone: 'lime', icon: <SparkleIcon /> },
  custom: { label: '나에게 맞춤', tone: 'primary', icon: <HeartIcon /> },
  classic: { label: '정석픽', tone: 'primary', icon: <StarIcon /> },
};

export default function PickBadge({ pick }: { pick: ConceptPick }) {
  const { label, tone, icon } = PICKS[pick];

  if (pick === 'dudu') {
    return (
      <S.DuduBadge tone={tone}>
        <S.BadgeMole pose="detective" width="2.125rem" aspectRatio="34 / 29.31" />
        {label}
      </S.DuduBadge>
    );
  }

  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
