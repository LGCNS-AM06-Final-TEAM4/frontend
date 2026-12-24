import { useState } from 'react';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import { PEOPLE_ASK_COPY as COPY } from '@/constants/aiCartConditions';
import * as S from './PeopleSheet.styles';

const MIN_PEOPLE = 1;
const MAX_PEOPLE = 20;

interface PeopleSheetProps {
  open: boolean;
  initialPeople: number;
  filledByDefault: boolean;
  onRetry: () => void;
  onNext: (people: number, saveAsDefault: boolean) => void;
}

export default function PeopleSheet({
  open,
  initialPeople,
  filledByDefault,
  onRetry,
  onNext,
}: PeopleSheetProps) {
  const [people, setPeople] = useState(initialPeople);
  const [saveAsDefault, setSaveAsDefault] = useState(false);

  return (
    <S.Sheet open={open} onOpenChange={() => undefined} closeOnBack={false}>
      <MoleSticker pose="detective" width="5.5rem" />
      <S.TextGroup>
        <S.Title>{COPY.title}</S.Title>
        {filledByDefault && <S.Description>{COPY.description}</S.Description>}
      </S.TextGroup>
      <S.Stepper>
        <S.Step
          aria-label={COPY.decrease}
          disabled={people <= MIN_PEOPLE}
          onClick={() => setPeople((value) => value - 1)}
        >
          −
        </S.Step>
        <S.Count aria-live="polite">{people}</S.Count>
        <S.Step
          aria-label={COPY.increase}
          disabled={people >= MAX_PEOPLE}
          onClick={() => setPeople((value) => value + 1)}
        >
          +
        </S.Step>
      </S.Stepper>
      <S.SaveDefault>
        <S.SaveDefaultCheckbox
          aria-label={COPY.saveDefault}
          checked={saveAsDefault}
          onChange={setSaveAsDefault}
        />
        <S.SaveDefaultLabel aria-hidden onClick={() => setSaveAsDefault((value) => !value)}>
          {COPY.saveDefault}
        </S.SaveDefaultLabel>
      </S.SaveDefault>
      <S.Actions>
        <Button size="L" variant="tertiary" onClick={onRetry}>
          {COPY.retry}
        </Button>
        <Button size="L" onClick={() => onNext(people, saveAsDefault)}>
          {COPY.next}
        </Button>
      </S.Actions>
    </S.Sheet>
  );
}
