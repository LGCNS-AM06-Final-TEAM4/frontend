import { useEffect, useRef, useState } from 'react';
import BackIcon from '@/assets/icons/back.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import EditIcon from '@/assets/icons/edit.svg?react';
import Button from '@/components/Button';
import IconButton from '@/components/IconButton';
import MoleSticker from '@/components/MoleSticker';
import {
  ANY_OPTION,
  CONDITION_CONFIRM_COPY as COPY,
  CONDITION_EDIT_COPY,
  CONDITION_EDIT_LABELS,
  type ConditionKind,
  peopleLabel,
} from '@/constants/aiCartConditions';
import { useBackToClose } from '@/hooks/useBackToClose';
import {
  BudgetEditor,
  DateEditor,
  DishEditor,
  ExcludeEditor,
  PlaceEditor,
} from './ConditionEditors';
import { CONDITION_ORDER, conditionLabel, toDateValue } from './conditionLabel';
import * as S from './ConditionSheet.styles';
import type { SituationConditions, SituationSummary } from './types';

interface ConditionSheetProps {
  open: boolean;
  situation: SituationSummary;
  onRetry: () => void;
  onBack?: () => void;
  onEditPeople: () => void;
  onConfirm: (conditions: SituationConditions) => void;
}

const defaultDraft = (kind: ConditionKind, conditions: SituationConditions) => {
  switch (kind) {
    case 'date':
      return {
        date: conditions.date?.date ?? toDateValue(new Date()),
        timeSlot: conditions.date?.timeSlot ?? ANY_OPTION,
      };
    case 'place':
      return conditions.place ?? '';
    case 'budget':
      return conditions.budget ?? '';
    case 'dishes':
      return conditions.dishes ?? [];
    case 'exclude':
      return conditions.exclude ?? { ingredients: [], cookTime: ANY_OPTION };
  }
};

const normalize = (kind: ConditionKind, draft: unknown): SituationConditions[ConditionKind] => {
  if (typeof draft === 'string') return draft.trim() || undefined;
  if (Array.isArray(draft)) return draft.length ? draft : undefined;
  if (kind === 'exclude') {
    const exclude = draft as NonNullable<SituationConditions['exclude']>;
    return exclude.ingredients.length || exclude.cookTime !== ANY_OPTION ? exclude : undefined;
  }
  return draft as SituationConditions[ConditionKind];
};

const withPending = (kind: ConditionKind, draft: unknown, pending: string) => {
  const next = pending.trim();
  if (!next) return draft;
  if (kind === 'dishes') {
    const dishes = draft as string[];
    return dishes.includes(next) ? dishes : [...dishes, next];
  }
  if (kind === 'exclude') {
    const exclude = draft as NonNullable<SituationConditions['exclude']>;
    return exclude.ingredients.includes(next)
      ? exclude
      : { ...exclude, ingredients: [...exclude.ingredients, next] };
  }
  return draft;
};

export default function ConditionSheet({
  open,
  situation,
  onRetry,
  onBack,
  onEditPeople,
  onConfirm,
}: ConditionSheetProps) {
  const [conditions, setConditions] = useState<SituationConditions>(situation.conditions ?? {});
  const [editing, setEditing] = useState<ConditionKind | null>(null);
  const [draft, setDraft] = useState<unknown>(null);
  const [pending, setPending] = useState('');
  const lastEdited = useRef<ConditionKind | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const chipGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing) {
      backRef.current?.focus();
      return;
    }
    const kind = lastEdited.current;
    if (!kind) return;
    lastEdited.current = null;
    const chips = chipGroupRef.current;
    const target =
      chips?.querySelector<HTMLButtonElement>(`[data-kind="${kind}"]`) ??
      chips?.querySelector<HTMLButtonElement>('[data-kind]');
    target?.focus();
  }, [editing]);

  const startEdit = (kind: ConditionKind) => {
    setDraft(defaultDraft(kind, conditions));
    setPending('');
    lastEdited.current = kind;
    setEditing(kind);
  };
  const cancelEdit = () => setEditing(null);
  const applyEdit = () => {
    if (!editing) return;
    const next = normalize(editing, withPending(editing, draft, pending));
    setConditions((current) => ({ ...current, [editing]: next }));
    setEditing(null);
  };
  const removeCondition = (kind: ConditionKind) =>
    setConditions((current) => ({ ...current, [kind]: undefined }));

  useBackToClose(open && !!editing, cancelEdit);

  const editor = (() => {
    switch (editing) {
      case 'date':
        return <DateEditor value={draft as never} onChange={setDraft} />;
      case 'place':
        return <PlaceEditor value={draft as never} onChange={setDraft} />;
      case 'budget':
        return <BudgetEditor value={draft as never} onChange={setDraft} />;
      case 'dishes':
        return (
          <DishEditor value={draft as never} onChange={setDraft} onPendingChange={setPending} />
        );
      case 'exclude':
        return (
          <ExcludeEditor value={draft as never} onChange={setDraft} onPendingChange={setPending} />
        );
      default:
        return null;
    }
  })();

  return (
    <S.Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && editing) cancelEdit();
      }}
      closeOnBack={false}
      describedBy={!editing}
      $editing={!!editing}
    >
      {editing ? (
        <>
          <S.EditTitleRow>
            <IconButton ref={backRef} aria-label="조건 확인으로 돌아가기" onClick={cancelEdit}>
              <BackIcon />
            </IconButton>
            <S.Title>{CONDITION_EDIT_COPY[editing].title}</S.Title>
          </S.EditTitleRow>
          <S.EditContent>{editor}</S.EditContent>
          <Button size="L" fullWidth onClick={applyEdit}>
            {CONDITION_EDIT_LABELS.apply}
          </Button>
        </>
      ) : (
        <>
          <S.Header>
            <MoleSticker pose="happy" width="4.5rem" />
            <S.HeaderText>
              <S.Title>{COPY.title}</S.Title>
              <S.Description>{COPY.description}</S.Description>
            </S.HeaderText>
          </S.Header>
          <S.SummaryList>
            <S.SummaryRow>
              <S.SummaryLabel>{COPY.situation}</S.SummaryLabel>
              <S.SummaryValue>{situation.summary}</S.SummaryValue>
            </S.SummaryRow>
            <S.SummaryRow>
              <S.SummaryLabel>{COPY.people}</S.SummaryLabel>
              <S.SummaryValue>
                {situation.people !== undefined && peopleLabel(situation.people)}
              </S.SummaryValue>
              <S.EditButton aria-label={`${COPY.people} 수정`} onClick={onEditPeople}>
                <EditIcon />
              </S.EditButton>
            </S.SummaryRow>
          </S.SummaryList>
          <S.Section>
            <S.SectionLabel $weight="medium">{COPY.conditions}</S.SectionLabel>
            <S.ChipGroup ref={chipGroupRef}>
              {CONDITION_ORDER.map((kind) => {
                const label = conditionLabel(kind, conditions);
                if (!label) return null;
                return (
                  <S.EditableChip key={kind}>
                    <S.EditableChipLabel
                      type="button"
                      data-kind={kind}
                      onClick={() => startEdit(kind)}
                    >
                      {label}
                    </S.EditableChipLabel>
                    <S.RemoveButton
                      aria-label={`${label} 지우기`}
                      onClick={() => removeCondition(kind)}
                    >
                      <CloseIcon />
                    </S.RemoveButton>
                  </S.EditableChip>
                );
              })}
            </S.ChipGroup>
            <S.Hint>{COPY.hint}</S.Hint>
          </S.Section>
          <S.Actions>
            <Button size="L" variant="tertiary" onClick={onBack ?? onRetry}>
              {onBack ? COPY.back : COPY.retry}
            </Button>
            <Button size="L" onClick={() => onConfirm(conditions)}>
              {COPY.confirm}
            </Button>
          </S.Actions>
        </>
      )}
    </S.Sheet>
  );
}
