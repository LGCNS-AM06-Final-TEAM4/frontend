import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import CloseIcon from '@/assets/icons/close.svg?react';
import orbThinking from '@/assets/images/orb/orb-thinking.webp';
import {
  clampPeople,
  CONFIRM_BACKGROUND_COPY as COPY,
  isPeopleInRange,
  peopleLabel,
} from '@/constants/aiCartConditions';
import { ROUTES } from '@/constants/routes';
import { MOCK_SITUATION_SUMMARY } from '@/mocks/aiCartConditions';
import {
  getDefaultPeople,
  saveDefaultPeople,
  type SituationResult,
} from '@/services/aiCartService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './AiCartConfirm.styles';
import { CONDITION_ORDER, conditionLabel } from './conditions/conditionLabel';
import ConditionSheet from './conditions/ConditionSheet';
import PeopleSheet from './conditions/PeopleSheet';
import type { SituationSummary } from './conditions/types';

type Step = 'people' | 'confirm';

export default function AiCartConfirm() {
  const navigate = useNavigate();
  const { state, key } = useLocation() as {
    state: { situation?: Partial<SituationResult> } | null;
    key: string;
  };
  const householdSize = useOnboardingStore((store) => store.householdSize);
  const userId = useAuthStore((store) => store.userId);
  const [situation] = useState<SituationSummary>(() => ({
    ...MOCK_SITUATION_SUMMARY,
    ...state?.situation,
    text: state?.situation?.text || MOCK_SITUATION_SUMMARY.text,
  }));
  const [defaultPeople] = useState(
    () => state?.situation?.defaultPeople ?? getDefaultPeople(userId, householdSize),
  );
  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const spokenPeople = situation.people;
  const askedPeople = spokenPeople === undefined || !isPeopleInRange(spokenPeople);
  const [people, setPeople] = useState(askedPeople ? undefined : spokenPeople);
  const [step, setStep] = useState<Step>(askedPeople ? 'people' : 'confirm');

  const retry = () =>
    navigate(ROUTES.AI_CART_LISTENING, {
      replace: true,
      state: { cookMode: state?.situation?.cookMode },
    });

  return (
    <S.Page>
      <S.Status>
        <S.MoleBox>
          <S.Mole pose="detective" width="2.8877rem" />
        </S.MoleBox>
        <S.StatusTitle>{COPY.title}</S.StatusTitle>
        <S.CloseButton
          size="M"
          aria-label={COPY.close}
          onClick={() => navigate(ROUTES.AI_CART, { replace: true })}
        >
          <CloseIcon />
        </S.CloseButton>
      </S.Status>
      <S.Content>
        <S.Transcript>{situation.text}</S.Transcript>
        <S.Dots>
          <S.Dot $delay="0ms" />
          <S.Dot $delay="160ms" />
          <S.Dot $delay="320ms" />
        </S.Dots>
        <S.Orb src={orbThinking} alt="" />
      </S.Content>
      <S.Hint>{COPY.hint}</S.Hint>

      <PeopleSheet
        key={`people-${key}`}
        open={step === 'people'}
        initialPeople={
          people ?? (spokenPeople === undefined ? defaultPeople : clampPeople(spokenPeople))
        }
        filledByDefault={spokenPeople === undefined}
        onRetry={retry}
        onNext={(count, saveAsDefault) => {
          if (saveAsDefault) saveDefaultPeople(userId, count);
          setSaveAsDefault(saveAsDefault);
          setPeople(count);
          setStep('confirm');
        }}
      />
      <ConditionSheet
        key={`confirm-${key}`}
        open={step === 'confirm'}
        situation={{ ...situation, people }}
        onRetry={retry}
        onBack={askedPeople ? () => setStep('people') : undefined}
        onEditPeople={() => setStep('people')}
        onConfirm={(conditions) =>
          navigate(ROUTES.LOADING_ANSWER, {
            state: {
              text: situation.text,
              summary: situation.summary,
              requestId: state?.situation?.requestId,
              situation: conditions,
              people,
              saveAsDefault,
              conditions: [
                ...CONDITION_ORDER.map((kind) => conditionLabel(kind, conditions)),
                people !== undefined && peopleLabel(people),
              ].filter(Boolean),
            },
          })
        }
      />
    </S.Page>
  );
}
