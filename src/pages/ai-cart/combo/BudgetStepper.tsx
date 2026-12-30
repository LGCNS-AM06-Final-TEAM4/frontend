import MoleSticker from '@/components/MoleSticker';
import { COMBO_EDIT_COPY } from '@/constants/aiCombo';
import { formatPrice } from './formatPrice';
import * as S from './BudgetStepper.styles';

interface BudgetStepperProps {
  price: number;
  steps: number[];
  step: number;
  reason: string;
  disabled: boolean;
  onStepChange: (step: number) => void;
}

export default function BudgetStepper({
  price,
  steps,
  step,
  reason,
  disabled,
  onStepChange,
}: BudgetStepperProps) {
  const last = steps.length - 1;
  const percent = (index: number) => (last > 0 ? (index / last) * 100 : 0);

  return (
    <S.Card>
      <S.Header>
        <S.Label>{COMBO_EDIT_COPY.currentPrice}</S.Label>
        <S.Price aria-live="polite">{formatPrice(price)}</S.Price>
      </S.Header>
      <S.Slider>
        <S.Track aria-hidden>
          <S.Active style={{ width: `${percent(step)}%` }} />
          {steps.map((value, index) => (
            <S.Stop key={value} $passed={index <= step} style={{ left: `${percent(index)}%` }} />
          ))}
          <S.Handle style={{ left: `${percent(step)}%` }} />
        </S.Track>
        <S.Range
          type="range"
          min={0}
          max={last}
          step={1}
          disabled={disabled}
          value={step}
          aria-label={COMBO_EDIT_COPY.budget}
          aria-valuetext={formatPrice(steps[step])}
          onChange={(event) => onStepChange(Number(event.target.value))}
        />
      </S.Slider>
      <S.Scale>
        <span>{formatPrice(steps[0])}</span>
        <span>{formatPrice(steps[last])}</span>
      </S.Scale>
      {reason && (
        <S.Reason>
          <MoleSticker pose="basket" width="2.25rem" />
          <S.Bubble>{reason}</S.Bubble>
        </S.Reason>
      )}
    </S.Card>
  );
}
