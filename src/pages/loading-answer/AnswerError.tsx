import { Fragment } from 'react';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import TextButton from '@/components/TextButton';
import { ANSWER_ERROR_COPY, type AnswerErrorKind } from '@/constants/aiCart';
import * as S from './AnswerError.styles';

const OFFSET: Record<AnswerErrorKind, string> = {
  failed: '5rem',
  repeated: '0',
  missing: '2.75rem',
};

interface AnswerErrorProps {
  kind: AnswerErrorKind;
  input?: string;
  onAction: () => void;
  onRewrite?: () => void;
}

export default function AnswerError({ kind, input, onAction, onRewrite }: AnswerErrorProps) {
  const { title, lines, action } = ANSWER_ERROR_COPY[kind];

  return (
    <>
      <S.Content role="alert" $offset={OFFSET[kind]}>
        <S.Halo>
          <MoleSticker pose="sleep" width="8.25rem" />
        </S.Halo>
        <S.Title>{title}</S.Title>
        <S.Description>
          {lines.map((line, index) => (
            <Fragment key={index}>
              {index > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </S.Description>
        {kind === 'failed' && input && (
          <S.PreservedInput>
            <S.PreservedLabel>입력한 내용</S.PreservedLabel>
            <S.PreservedText>"{input}"</S.PreservedText>
          </S.PreservedInput>
        )}
      </S.Content>
      <S.Footer>
        <Button fullWidth onClick={onAction}>
          {action}
        </Button>
        {kind === 'failed' && onRewrite && <TextButton onClick={onRewrite}>다시 입력</TextButton>}
      </S.Footer>
    </>
  );
}
