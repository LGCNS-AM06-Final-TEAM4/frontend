import type { AriaRole } from 'react';
import Button from '@/components/Button';
import TextButton from '@/components/TextButton';
import * as S from './Coachmark.styles';

interface CoachmarkProps {
  title: string;
  body: string;
  step?: string;
  nextLabel?: string;
  onNext: () => void;
  onSkip?: () => void;
  caret?: boolean;
  role?: AriaRole;
  className?: string;
}

export default function Coachmark({
  title,
  body,
  step,
  nextLabel = '다음',
  onNext,
  onSkip,
  caret = true,
  role = 'dialog',
  className,
}: CoachmarkProps) {
  return (
    <S.Bubble role={role} aria-label={title} className={className}>
      {caret && <S.Caret aria-hidden />}
      <S.Title>{title}</S.Title>
      <S.Body>{body}</S.Body>
      <S.Foot>
        <S.Step>{step}</S.Step>
        {onSkip && <TextButton onClick={onSkip}>건너뛰기</TextButton>}
        <Button size="M" onClick={onNext}>
          {nextLabel}
        </Button>
      </S.Foot>
    </S.Bubble>
  );
}
