import { useState, type ReactNode } from 'react';
import EditIcon from '@/assets/icons/edit.svg?react';
import { COMBO_EDIT_COPY } from '@/constants/aiCombo';
import * as S from './TitleField.styles';

interface TitleFieldProps {
  title: string;
  status: ReactNode;
  onChange: (title: string) => void;
}

export default function TitleField({ title, status, onChange }: TitleFieldProps) {
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState(title);

  const commit = () => {
    const next = input.trim();
    if (next && next !== title) onChange(next);
    else setInput(title);
    setEditing(false);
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
            onChange={(event) => setInput(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Enter') commit();
              if (event.key === 'Escape') {
                setInput(title);
                setEditing(false);
              }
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
          onClick={() => {
            setInput(title);
            setEditing(true);
          }}
        >
          <EditIcon aria-hidden />
        </S.EditButton>
      )}
    </S.Field>
  );
}
