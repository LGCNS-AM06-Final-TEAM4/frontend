import { useState, type ReactNode } from 'react';
import EditIcon from '@/assets/icons/edit.svg?react';
import { COMBO_EDIT_COPY } from '@/constants/aiCombo';
import * as S from './TitleField.styles';

interface TitleFieldProps {
  title: string;
  status: ReactNode;
  disabled: boolean;
  onChange: (title: string) => void;
}

export default function TitleField({ title, status, disabled, onChange }: TitleFieldProps) {
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState(title);
  const [original, setOriginal] = useState(title);

  const restore = () => {
    if (title !== original) onChange(original);
    setEditing(false);
  };

  const commit = () => {
    if (!input.trim()) restore();
    else setEditing(false);
  };

  return (
    <S.Field>
      <S.Stack>
        {editing ? (
          <S.Input
            value={input}
            aria-label={COMBO_EDIT_COPY.titleInput}
            enterKeyHint="done"
            autoFocus
            readOnly={disabled}
            onChange={(event) => {
              setInput(event.target.value);
              const next = event.target.value.trim();
              if (next) onChange(next);
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Enter') commit();
              if (event.key === 'Escape') restore();
            }}
          />
        ) : (
          <S.Title>{title}</S.Title>
        )}
        {status}
      </S.Stack>
      {!editing && (
        <S.EditButton
          aria-label={COMBO_EDIT_COPY.editTitle}
          disabled={disabled}
          onClick={() => {
            setInput(title);
            setOriginal(title);
            setEditing(true);
          }}
        >
          <EditIcon aria-hidden />
        </S.EditButton>
      )}
    </S.Field>
  );
}
