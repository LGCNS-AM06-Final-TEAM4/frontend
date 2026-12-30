import { useState, type KeyboardEvent } from 'react';
import CloseIcon from '@/assets/icons/close.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import Chip from '@/components/Chip';
import {
  BUDGET_PRESETS,
  CONDITION_EDIT_LABELS as LABELS,
  COOK_TIMES,
  PLACE_PRESETS,
  TIME_SLOTS,
} from '@/constants/aiCartConditions';
import Calendar from './Calendar';
import { toDateValue } from './conditionLabel';
import * as S from './ConditionSheet.styles';
import type { SituationConditions } from './types';

type Draft<K extends keyof SituationConditions> = NonNullable<SituationConditions[K]>;

interface EditorProps<K extends keyof SituationConditions> {
  value: Draft<K>;
  onChange: (value: Draft<K>) => void;
}

interface ListEditorProps<K extends keyof SituationConditions> extends EditorProps<K> {
  onPendingChange: (pending: string) => void;
}

const onEnter = (callback: () => void) => (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
  event.preventDefault();
  callback();
};

function PresetChips({
  options,
  value,
  onSelect,
}: {
  options: readonly string[];
  value: string;
  onSelect: (option: string) => void;
}) {
  return (
    <S.ChipGroup>
      {options.map((option) => (
        <Chip
          key={option}
          state={option === value ? 'selected' : 'default'}
          onClick={() => onSelect(option)}
        >
          {option}
        </Chip>
      ))}
    </S.ChipGroup>
  );
}

export function DateEditor({ value, onChange }: EditorProps<'date'>) {
  return (
    <>
      <Calendar
        value={value.date ?? toDateValue(new Date())}
        onChange={(date) => onChange({ ...value, date })}
      />
      <S.Section>
        <S.SectionLabel>{LABELS.timeSlot}</S.SectionLabel>
        <PresetChips
          options={TIME_SLOTS}
          value={value.timeSlot}
          onSelect={(timeSlot) =>
            onChange({ ...value, timeSlot: timeSlot as Draft<'date'>['timeSlot'] })
          }
        />
      </S.Section>
    </>
  );
}

function PresetOrInput({
  label,
  labelWeight,
  presets,
  placeholder,
  unit,
  hint,
  numeric,
  value,
  onChange,
}: {
  label: string;
  labelWeight?: 'medium' | 'semibold';
  presets: readonly string[];
  placeholder: string;
  unit?: string;
  hint?: string;
  numeric?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const isPreset = presets.includes(value);
  const [input, setInput] = useState(() => {
    if (isPreset) return '';
    return numeric ? value.replace(/\D/g, '') : value;
  });

  return (
    <>
      <S.Section>
        <S.SectionLabel $weight={labelWeight}>{label}</S.SectionLabel>
        <PresetChips
          options={presets}
          value={isPreset ? value : ''}
          onSelect={(option) => {
            setInput('');
            onChange(option);
          }}
        />
      </S.Section>
      <S.Section>
        <S.SectionLabel>{LABELS.directInput}</S.SectionLabel>
        <S.InputBox>
          <S.Input
            value={input}
            placeholder={placeholder}
            inputMode={numeric ? 'numeric' : undefined}
            aria-label={`${label} ${LABELS.directInput}`}
            onChange={(event) => {
              const next = numeric ? event.target.value.replace(/\D/g, '') : event.target.value;
              setInput(next);
              if (!numeric) onChange(next);
              else onChange(Number(next) > 0 ? `${Number(next).toLocaleString()}원 이하` : '');
            }}
          />
          {unit && <S.InputUnit>{unit}</S.InputUnit>}
        </S.InputBox>
        {hint && <S.Hint>{hint}</S.Hint>}
      </S.Section>
    </>
  );
}

export function PlaceEditor({ value, onChange }: EditorProps<'place'>) {
  return (
    <PresetOrInput
      label={LABELS.placePresets}
      presets={PLACE_PRESETS}
      placeholder={LABELS.placePlaceholder}
      value={value}
      onChange={onChange}
    />
  );
}

export function BudgetEditor({ value, onChange }: EditorProps<'budget'>) {
  return (
    <PresetOrInput
      label={LABELS.budgetPresets}
      labelWeight="medium"
      presets={BUDGET_PRESETS}
      placeholder={LABELS.budgetPlaceholder}
      unit={LABELS.budgetUnit}
      hint={LABELS.budgetHint}
      numeric
      value={value}
      onChange={onChange}
    />
  );
}

function AddInput({
  placeholder,
  onAdd,
  onPendingChange,
}: {
  placeholder: string;
  onAdd: (value: string) => void;
  onPendingChange: (pending: string) => void;
}) {
  const [input, setInput] = useState('');
  const update = (next: string) => {
    setInput(next);
    onPendingChange(next);
  };
  const add = () => {
    const next = input.trim();
    if (!next) return;
    onAdd(next);
    update('');
  };

  return (
    <S.InputBox>
      <PlusIcon aria-hidden />
      <S.Input
        value={input}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="done"
        onChange={(event) => update(event.target.value)}
        onKeyDown={onEnter(add)}
      />
    </S.InputBox>
  );
}

export function DishEditor({ value, onChange, onPendingChange }: ListEditorProps<'dishes'>) {
  return (
    <S.Section>
      <S.SectionLabel>{LABELS.requestedDishes}</S.SectionLabel>
      {value.length > 0 && (
        <S.DishList>
          {value.map((dish) => (
            <S.DishRow key={dish}>
              <span>{dish}</span>
              <S.RemoveButton
                $size="M"
                aria-label={`${dish} 지우기`}
                onClick={() => onChange(value.filter((item) => item !== dish))}
              >
                <CloseIcon />
              </S.RemoveButton>
            </S.DishRow>
          ))}
        </S.DishList>
      )}
      <AddInput
        placeholder={LABELS.dishPlaceholder}
        onAdd={(dish) => !value.includes(dish) && onChange([...value, dish])}
        onPendingChange={onPendingChange}
      />
    </S.Section>
  );
}

export function ExcludeEditor({ value, onChange, onPendingChange }: ListEditorProps<'exclude'>) {
  const [adding, setAdding] = useState(false);
  const addIngredient = (ingredient: string) => {
    if (!value.ingredients.includes(ingredient)) {
      onChange({ ...value, ingredients: [...value.ingredients, ingredient] });
    }
    setAdding(false);
  };

  return (
    <>
      <S.Section>
        <S.SectionLabel>{LABELS.excludeIngredients}</S.SectionLabel>
        <S.ChipGroup>
          {value.ingredients.map((ingredient) => (
            <Chip
              key={ingredient}
              state="selected"
              trailingIcon={<CloseIcon />}
              aria-label={`${ingredient} 지우기`}
              aria-pressed={undefined}
              onClick={() =>
                onChange({
                  ...value,
                  ingredients: value.ingredients.filter((item) => item !== ingredient),
                })
              }
            >
              {ingredient}
            </Chip>
          ))}
          <Chip leadingIcon={<PlusIcon />} onClick={() => setAdding(true)}>
            {LABELS.addIngredient}
          </Chip>
        </S.ChipGroup>
        {adding && (
          <AddInput
            placeholder={LABELS.ingredientPlaceholder}
            onAdd={addIngredient}
            onPendingChange={onPendingChange}
          />
        )}
      </S.Section>
      <S.Section>
        <S.SectionLabel>{LABELS.cookTime}</S.SectionLabel>
        <PresetChips
          options={COOK_TIMES}
          value={value.cookTime}
          onSelect={(cookTime) =>
            onChange({ ...value, cookTime: cookTime as Draft<'exclude'>['cookTime'] })
          }
        />
      </S.Section>
    </>
  );
}
