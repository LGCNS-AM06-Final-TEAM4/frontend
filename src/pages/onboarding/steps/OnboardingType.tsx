import { useNavigate } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import personaDiet from '@/assets/onboarding/persona-diet.webp';
import personaFamilyMeal from '@/assets/onboarding/persona-family-meal.webp';
import personaParty from '@/assets/onboarding/persona-party.webp';
import personaSolo from '@/assets/onboarding/persona-solo.webp';
import personaStudentSnack from '@/assets/onboarding/persona-student-snack.webp';
import Chip from '@/components/Chip';
import { SHOPPING_TYPES, SITUATIONS, type ShoppingType } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingType.styles';

const PERSONA_IMAGES: Record<ShoppingType, string> = {
  STUDENT_SNACK: personaStudentSnack,
  FAMILY_MEAL: personaFamilyMeal,
  PARTY: personaParty,
  SOLO: personaSolo,
  DIET: personaDiet,
};

export default function OnboardingType() {
  const navigate = useNavigate();
  const shoppingType = useOnboardingStore((s) => s.shoppingType);
  const situations = useOnboardingStore((s) => s.situations);
  const setShoppingType = useOnboardingStore((s) => s.setShoppingType);
  const toggleSituation = useOnboardingStore((s) => s.toggleSituation);
  const isComplete = useOnboardingStore(selectStepComplete.type);

  const handleNext = () => {
    if (!isComplete) return;
    navigate(ROUTES.ONBOARDING_ALLERGY, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={1}
      title={'어떤 장보기를\n주로 하세요?'}
      subtitle={'가장 가까운 하나를 골라주세요.\n첫 카드가 달라져요.'}
      molePose="idea"
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.PersonaGrid role="radiogroup" aria-label="장보기 유형 선택">
        {SHOPPING_TYPES.map((item) => {
          const isSelected = shoppingType === item.value;
          const isWide = item.value === 'DIET';

          return (
            <S.PersonaCard
              key={item.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              $selected={isSelected}
              $wide={isWide}
              onClick={() => setShoppingType(item.value)}
            >
              <S.PersonaImage src={PERSONA_IMAGES[item.value]} alt="" aria-hidden />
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
          {SITUATIONS.map((situation) => {
            const isSelected = situations.includes(situation.value);
            return (
              <Chip
                key={situation.value}
                state={isSelected ? 'selected' : 'default'}
                onClick={() => toggleSituation(situation.value)}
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
