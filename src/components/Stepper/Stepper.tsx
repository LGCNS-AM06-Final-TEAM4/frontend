import MinusIcon from '@/assets/icons/minus.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import * as S from './Stepper.styles';

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  className?: string;
}

export default function Stepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  className,
}: StepperProps) {
  return (
    <S.Stepper role="group" aria-label={`${label} 수량`} className={className}>
      <S.Control
        aria-label="수량 줄이기"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon aria-hidden />
      </S.Control>
      <S.Count aria-live="polite">{value}</S.Count>
      <S.Control
        aria-label="수량 늘리기"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon aria-hidden />
      </S.Control>
    </S.Stepper>
  );
}
