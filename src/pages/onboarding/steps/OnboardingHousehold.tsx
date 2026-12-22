import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import Chip from '@/components/Chip';
import { HOUSEHOLD_SIZES, type CookingFrequency, type HouseholdSize } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import {
  useEditDraft,
  useOnboardingEditMode,
} from '@/pages/onboarding/hooks/useOnboardingEditMode';
import { useOnboardingOptions } from '@/pages/onboarding/hooks/useOnboardingOptions';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingHousehold.styles';

const HOUSEHOLD_SIZE_LABEL: Record<HouseholdSize, string> = Object.fromEntries(
  HOUSEHOLD_SIZES.map((item) => [item.value, item.label]),
) as Record<HouseholdSize, string>;

const HIGHLIGHT_DURATION_MS = 1800;

export default function OnboardingHousehold() {
  const navigate = useNavigate();
  const { isEditMode, editTarget, navigateBack, exitEditMode } = useOnboardingEditMode();
  const { data: options } = useOnboardingOptions();
  const householdCardRef = useRef<HTMLDivElement>(null);
  const cookingCardRef = useRef<HTMLDivElement>(null);
  const [highlightedSection, setHighlightedSection] = useState<
    'household' | 'cookingFrequency' | null
  >(() =>
    isEditMode && (editTarget === 'household' || editTarget === 'cookingFrequency')
      ? editTarget
      : null,
  );
  const storeHouseholdSize = useOnboardingStore((s) => s.householdSize);
  const storeCookingFrequency = useOnboardingStore((s) => s.cookingFrequency);
  const setHouseholdSize = useOnboardingStore((s) => s.setHouseholdSize);
  const setCookingFrequency = useOnboardingStore((s) => s.setCookingFrequency);
  const commitAnswers = useOnboardingStore((s) => s.commitAnswers);

  useEffect(() => {
    if (!highlightedSection) return;
    const targetElement =
      highlightedSection === 'household' ? householdCardRef.current : cookingCardRef.current;
    if (targetElement) {
      if (typeof targetElement.scrollIntoView === 'function') {
        const prefersReducedMotion =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        targetElement.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
      if (typeof targetElement.focus === 'function') {
        targetElement.focus({ preventScroll: true });
      }
    }
    const timer = window.setTimeout(() => setHighlightedSection(null), HIGHLIGHT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [highlightedSection]);

  const draft = useEditDraft(isEditMode, {
    householdSize: storeHouseholdSize,
    cookingFrequency: storeCookingFrequency,
  });
  const { householdSize, cookingFrequency } = draft.value;
  const isComplete = selectStepComplete.household(draft.value);

  const handleSelectHouseholdSize = (size: HouseholdSize) => {
    setHighlightedSection(null);
    if (isEditMode) {
      draft.updateDraft((current) => ({ ...current, householdSize: size }));
      return;
    }
    setHouseholdSize(size);
  };

  const handleSelectCookingFrequency = (frequency: CookingFrequency) => {
    setHighlightedSection(null);
    if (isEditMode) {
      draft.updateDraft((current) => ({ ...current, cookingFrequency: frequency }));
      return;
    }
    setCookingFrequency(frequency);
  };

  const handleBack = () => {
    navigateBack(ROUTES.ONBOARDING_DISLIKE);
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
    navigate(ROUTES.ONBOARDING_TASTE, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={4}
      mode={isEditMode ? 'edit' : 'onboarding'}
      title={'얼마나, 어떻게\n드세요?'}
      subtitle="적당한 용량과 원재료 및 완제품 비중을 맞춰요"
      molePose="chef"
      onBack={handleBack}
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.Questions>
        <S.QuestionCard
          ref={householdCardRef}
          tabIndex={-1}
          $radius={24}
          $highlighted={highlightedSection === 'household'}
        >
          <S.LabelRow>
            <S.QuestionTitle>집에서 몇 명이 먹나요?</S.QuestionTitle>
            <S.RequiredBadge>필수</S.RequiredBadge>
          </S.LabelRow>
          <S.ChipGroup role="radiogroup" aria-label="가구 인원 선택">
            {options.householdSizes.map((size) => {
              const isSelected = householdSize === size;
              return (
                <Chip
                  key={size}
                  role="radio"
                  aria-checked={isSelected}
                  aria-pressed={undefined}
                  state={isSelected ? 'selected' : 'default'}
                  onClick={() => handleSelectHouseholdSize(size)}
                >
                  {HOUSEHOLD_SIZE_LABEL[size]}
                </Chip>
              );
            })}
          </S.ChipGroup>
          <S.HelperText>담는 수량 / 용량 기준이에요</S.HelperText>
        </S.QuestionCard>

        <S.QuestionCard
          ref={cookingCardRef}
          tabIndex={-1}
          $radius={24}
          $highlighted={highlightedSection === 'cookingFrequency'}
        >
          <S.LabelRow>
            <S.QuestionTitle>얼마나 자주 요리해요?</S.QuestionTitle>
            <S.RequiredBadge>필수</S.RequiredBadge>
          </S.LabelRow>
          <S.ChipGroup role="radiogroup" aria-label="요리 빈도 선택">
            {options.cookingFrequencies.map((item) => {
              const isSelected = cookingFrequency === item.code;
              return (
                <Chip
                  key={item.code}
                  role="radio"
                  aria-checked={isSelected}
                  aria-pressed={undefined}
                  state={isSelected ? 'selected' : 'default'}
                  onClick={() => handleSelectCookingFrequency(item.code)}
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
