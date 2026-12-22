import { useLocation, useNavigate } from 'react-router';
import Chip from '@/components/Chip';
import { COOKING_FREQUENCIES, HOUSEHOLD_SIZES } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingHousehold.styles';

interface OnboardingNavState {
  fromOnboarding?: boolean;
}

export default function OnboardingHousehold() {
  const navigate = useNavigate();
  const location = useLocation();
  const householdSize = useOnboardingStore((s) => s.householdSize);
  const cookingFrequency = useOnboardingStore((s) => s.cookingFrequency);
  const setHouseholdSize = useOnboardingStore((s) => s.setHouseholdSize);
  const setCookingFrequency = useOnboardingStore((s) => s.setCookingFrequency);
  const isComplete = useOnboardingStore(selectStepComplete.household);

  const handleBack = () => {
    const state = location.state as OnboardingNavState | null;
    if (state?.fromOnboarding) {
      navigate(-1);
      return;
    }
    navigate(ROUTES.ONBOARDING_DISLIKE);
  };

  const handleNext = () => {
    if (!isComplete) return;
    navigate(ROUTES.ONBOARDING_TASTE, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={4}
      title={'얼마나, 어떻게\n드세요?'}
      subtitle="적당한 용량과 원재료 및 완제품 비중을 맞춰요"
      molePose="chef"
      onBack={handleBack}
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.Questions>
        <S.QuestionCard $radius={24}>
          <S.LabelRow>
            <S.QuestionTitle>집에서 몇 명이 먹나요?</S.QuestionTitle>
            <S.RequiredBadge>필수</S.RequiredBadge>
          </S.LabelRow>
          <S.ChipGroup role="radiogroup" aria-label="가구 인원 선택">
            {HOUSEHOLD_SIZES.map((item) => {
              const isSelected = householdSize === item.value;
              return (
                <Chip
                  key={item.value}
                  role="radio"
                  aria-checked={isSelected}
                  aria-pressed={undefined}
                  state={isSelected ? 'selected' : 'default'}
                  onClick={() => setHouseholdSize(item.value)}
                >
                  {item.label}
                </Chip>
              );
            })}
          </S.ChipGroup>
          <S.HelperText>담는 수량 / 용량 기준이에요</S.HelperText>
        </S.QuestionCard>

        <S.QuestionCard $radius={24}>
          <S.LabelRow>
            <S.QuestionTitle>얼마나 자주 요리해요?</S.QuestionTitle>
            <S.RequiredBadge>필수</S.RequiredBadge>
          </S.LabelRow>
          <S.ChipGroup role="radiogroup" aria-label="요리 빈도 선택">
            {COOKING_FREQUENCIES.map((item) => {
              const isSelected = cookingFrequency === item.value;
              return (
                <Chip
                  key={item.value}
                  role="radio"
                  aria-checked={isSelected}
                  aria-pressed={undefined}
                  state={isSelected ? 'selected' : 'default'}
                  onClick={() => setCookingFrequency(item.value)}
                >
                  {item.label}
                </Chip>
              );
            })}
          </S.ChipGroup>
          <S.HelperText>자주 하면 원재료, 아니면 완제품 / 밀키트를 먼저 보여줘요</S.HelperText>
        </S.QuestionCard>
      </S.Questions>
    </OnboardingLayout>
  );
}
