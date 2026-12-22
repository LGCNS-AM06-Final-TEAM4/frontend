import { useNavigate } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import Chip from '@/components/Chip';
import type { ShoppingType, Situation } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { PERSONA_IMAGES } from '@/pages/onboarding/constants/assets';
import {
  toggleListItem,
  useEditDraft,
  useOnboardingEditMode,
} from '@/pages/onboarding/hooks/useOnboardingEditMode';
import { useOnboardingOptions } from '@/pages/onboarding/hooks/useOnboardingOptions';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingType.styles';

export default function OnboardingType() {
  const navigate = useNavigate();
  const { isEditMode, exitEditMode } = useOnboardingEditMode();
  const { data: options } = useOnboardingOptions();
  const storeShoppingType = useOnboardingStore((s) => s.shoppingType);
  const storeSituations = useOnboardingStore((s) => s.situations);
  const setShoppingType = useOnboardingStore((s) => s.setShoppingType);
  const toggleSituation = useOnboardingStore((s) => s.toggleSituation);
  const commitAnswers = useOnboardingStore((s) => s.commitAnswers);

  const draft = useEditDraft(isEditMode, {
    shoppingType: storeShoppingType,
    situations: storeSituations,
  });
  const { shoppingType, situations } = draft.value;
  const isComplete = selectStepComplete.type(draft.value);

  const handleSelectShoppingType = (nextType: ShoppingType) => {
    if (isEditMode) {
      draft.updateDraft((current) => ({ ...current, shoppingType: nextType }));
      return;
    }
    setShoppingType(nextType);
  };

  const handleToggleSituation = (situation: Situation) => {
    if (isEditMode) {
      draft.updateDraft((current) => ({
        ...current,
        situations: toggleListItem(current.situations, situation),
      }));
      return;
    }
    toggleSituation(situation);
  };

  const handleNext = () => {
    if (!isComplete) return;
    if (isEditMode) {
      if (draft.hasDraft) {
        commitAnswers(draft.value);
      }
      exitEditMode();
      return;
    }
    navigate(ROUTES.ONBOARDING_ALLERGY, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={1}
      mode={isEditMode ? 'edit' : 'onboarding'}
      title={'어떤 장보기를\n주로 하세요?'}
      subtitle={'가장 가까운 하나를 골라주세요.\n첫 카드가 달라져요.'}
      molePose="idea"
      onBack={isEditMode ? exitEditMode : undefined}
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.PersonaGrid role="radiogroup" aria-label="장보기 유형 선택">
        {options.shoppingTypes.map((item) => {
          const isSelected = shoppingType === item.code;
          const isWide = item.code === 'DIET';
          const personaImage = PERSONA_IMAGES[item.code];

          return (
            <S.PersonaCard
              key={item.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              $selected={isSelected}
              $wide={isWide}
              onClick={() => handleSelectShoppingType(item.code)}
            >
              {personaImage && <S.PersonaImage src={personaImage} alt="" aria-hidden />}
              <S.PersonaScrim aria-hidden />
              {isSelected && (
                <S.CheckBadge aria-hidden>
                  <CheckIcon />
                </S.CheckBadge>
              )}
              <S.PersonaText>
                <S.PersonaLabel>{item.label}</S.PersonaLabel>
                <S.PersonaDescription>{item.description}</S.PersonaDescription>
              </S.PersonaText>
            </S.PersonaCard>
          );
        })}
      </S.PersonaGrid>

      <S.OccasionCard $radius={24}>
        <S.OccasionHeader>
          <S.OccasionTitle>주로 언제 찾나요?</S.OccasionTitle>
          <S.RequiredBadge>필수</S.RequiredBadge>
        </S.OccasionHeader>
        <S.ChipGroup role="group" aria-label="장보기 상황 선택">
          {options.shoppingSituations.map((situation) => {
            const isSelected = situations.includes(situation.code);
            return (
              <Chip
                key={situation.code}
                state={isSelected ? 'selected' : 'default'}
                onClick={() => handleToggleSituation(situation.code)}
              >
                {situation.label}
              </Chip>
            );
          })}
        </S.ChipGroup>
        <S.HelperText>상황에 맞는 카드를 섞어서 보여줘요</S.HelperText>
      </S.OccasionCard>
    </OnboardingLayout>
  );
}
