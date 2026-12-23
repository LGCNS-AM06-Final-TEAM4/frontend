import { useLocation, useNavigate } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import personaFamilyMeal from '@/assets/onboarding/persona-family-meal.webp';
import personaSolo from '@/assets/onboarding/persona-solo.webp';
import personaStudentSnack from '@/assets/onboarding/persona-student-snack.webp';
import tasteKorean from '@/assets/onboarding/taste-korean.webp';
import tasteLunchbox from '@/assets/onboarding/taste-lunchbox.webp';
import tasteParty from '@/assets/onboarding/taste-party.webp';
import { TASTES, type Taste } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingTaste.styles';

interface OnboardingNavState {
  fromOnboarding?: boolean;
}

const TASTE_IMAGES: Record<Taste, string> = {
  KOREAN: tasteKorean,
  BUNSIK: personaFamilyMeal,
  DUMPLING_EASY: personaSolo,
  PARTY: tasteParty,
  SNACK_DESSERT: personaStudentSnack,
  LUNCHBOX: tasteLunchbox,
};

export default function OnboardingTaste() {
  const navigate = useNavigate();
  const location = useLocation();
  const tastes = useOnboardingStore((s) => s.tastes);
  const toggleTaste = useOnboardingStore((s) => s.toggleTaste);
  const isComplete = useOnboardingStore(selectStepComplete.taste);

  const handleBack = () => {
    const state = location.state as OnboardingNavState | null;
    if (state?.fromOnboarding) {
      navigate(-1);
      return;
    }
    navigate(ROUTES.ONBOARDING_HOUSEHOLD);
  };

  const handleNext = () => {
    if (!isComplete) return;
    navigate(ROUTES.ONBOARDING_DONE, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={5}
      title={'끌리는 음식을\n눌러주세요'}
      subtitle="좋아하는 걸 모두 골라주세요 (여러 개 가능)"
      molePose="love"
      onBack={handleBack}
      ctaLabel="완료"
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.TasteGrid role="group" aria-label="좋아하는 음식 선택">
        {TASTES.map((item) => {
          const isSelected = tastes.includes(item.value);
          return (
            <S.TasteCard
              key={item.value}
              type="button"
              aria-pressed={isSelected}
              $selected={isSelected}
              onClick={() => toggleTaste(item.value)}
            >
              <S.ImageBox $selected={isSelected}>
                <S.FoodImage src={TASTE_IMAGES[item.value]} alt="" aria-hidden />
                <S.CheckBadge $selected={isSelected} aria-hidden>
                  {isSelected && <CheckIcon />}
                </S.CheckBadge>
              </S.ImageBox>
              <S.TasteLabel $selected={isSelected}>{item.label}</S.TasteLabel>
            </S.TasteCard>
          );
        })}
      </S.TasteGrid>
    </OnboardingLayout>
  );
}
