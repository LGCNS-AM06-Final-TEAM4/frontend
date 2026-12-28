import { useEffect, useRef, useState } from 'react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import BottomSheet from '@/components/BottomSheet';
import Chip from '@/components/Chip';
import {
  DISLIKE_REASON_LABEL,
  DISLIKE_SHEET_COPY,
  STEP_CHANGE_GUARD_MS,
} from '@/constants/homeDislike';
import type { HomeSwipeIngredient } from '@/services/homeSwipeService';
import type { DislikeReason } from '@/stores/useSwipeStore';
import * as S from './DislikeReasonSheet.styles';

// 1단계 사유 칩은 토글이 아니라 바로 실행되는 액션이라 Chip의 기본 aria-pressed를 끔
const ACTION_CHIP = { 'aria-pressed': undefined };

interface DislikeReasonSheetProps {
  open: boolean;
  ingredients: HomeSwipeIngredient[];
  onClose: () => void;
  onSubmit: (reason: DislikeReason, semanticIds?: string[]) => void;
}

export default function DislikeReasonSheet({
  open,
  ingredients,
  onClose,
  onSubmit,
}: DislikeReasonSheetProps) {
  const [step, setStep] = useState<'reason' | 'ingredient'>('reason');
  const [selected, setSelected] = useState<string[]>([]);
  const [prevOpen, setPrevOpen] = useState(open);
  const steppedAt = useRef(0);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setStep('reason');
      setSelected([]);
    }
  }

  useEffect(() => {
    if (open) steppedAt.current = 0;
  }, [open]);

  // 닫히는 중이거나 단계가 막 바뀐 직후의 더블탭은 무시
  const isBlocked = () => !open || performance.now() - steppedAt.current < STEP_CHANGE_GUARD_MS;

  const submit = (reason: DislikeReason) => {
    if (isBlocked()) return;
    steppedAt.current = performance.now();
    onSubmit(reason, selected.length ? selected : undefined);
  };

  const goToIngredients = () => {
    if (isBlocked()) return;
    steppedAt.current = performance.now();
    setStep('ingredient');
  };

  const toggle = (id: string) => {
    if (isBlocked()) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  };

  const { title, description } = DISLIKE_SHEET_COPY[step];

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={title}
      description={description}
      action={
        step === 'ingredient'
          ? { label: DISLIKE_SHEET_COPY.submit, onClick: () => submit('CANNOT_EAT') }
          : undefined
      }
    >
      {step === 'reason' ? (
        <S.Chips key="reason">
          <Chip {...ACTION_CHIP} onClick={() => submit('TOO_EXPENSIVE')}>
            {DISLIKE_REASON_LABEL.TOO_EXPENSIVE}
          </Chip>
          <Chip {...ACTION_CHIP} trailingIcon={<ChevronRightIcon />} onClick={goToIngredients}>
            {DISLIKE_REASON_LABEL.CANNOT_EAT}
          </Chip>
          <Chip {...ACTION_CHIP} onClick={() => submit('JUST_DISLIKE')}>
            {DISLIKE_REASON_LABEL.JUST_DISLIKE}
          </Chip>
        </S.Chips>
      ) : ingredients.length ? (
        <S.Chips key="ingredient">
          {ingredients.map((item) => (
            <Chip
              key={item.semanticId}
              state={selected.includes(item.semanticId) ? 'selected' : 'default'}
              onClick={() => toggle(item.semanticId)}
            >
              {item.name}
            </Chip>
          ))}
        </S.Chips>
      ) : (
        <S.Empty>{DISLIKE_SHEET_COPY.noIngredients}</S.Empty>
      )}
    </BottomSheet>
  );
}
