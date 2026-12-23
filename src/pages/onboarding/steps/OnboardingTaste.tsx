import { useState } from 'react';
import { useNavigate } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import type { Taste } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { TASTE_IMAGES } from '@/pages/onboarding/constants/assets';
import {
  toggleListItem,
  useEditDraft,
  useOnboardingEditMode,
} from '@/pages/onboarding/hooks/useOnboardingEditMode';
import { useOnboardingOptions } from '@/pages/onboarding/hooks/useOnboardingOptions';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingTaste.styles';

export default function OnboardingTaste() {
  const navigate = useNavigate();
  const { isEditMode, navigateBack, exitEditMode } = useOnboardingEditMode();
  const { data: options } = useOnboardingOptions();
  const [failedUrls, setFailedUrls] = useState<ReadonlySet<string>>(() => new Set());
  const storeTastes = useOnboardingStore((s) => s.tastes);
  const toggleTaste = useOnboardingStore((s) => s.toggleTaste);
  const commitAnswers = useOnboardingStore((s) => s.commitAnswers);

  const draft = useEditDraft(isEditMode, storeTastes);
  const tastes = draft.value;
  const isComplete = selectStepComplete.taste({ tastes });

  const handleToggleTaste = (taste: Taste) => {
    if (isEditMode) {
      draft.updateDraft((current) => toggleListItem(current, taste));
      return;
    }
    toggleTaste(taste);
  };

  const handleBack = () => {
    navigateBack(ROUTES.ONBOARDING_HOUSEHOLD);
  };

  const handleNext = () => {
    if (!isComplete) return;
    if (isEditMode) {
      if (draft.hasDraft) {
        commitAnswers({ tastes: draft.value });
      }
      exitEditMode();
      return;
    }
    navigate(ROUTES.ONBOARDING_DONE, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={5}
      mode={isEditMode ? 'edit' : 'onboarding'}
      title={'끌리는 음식을\n눌러주세요'}
      subtitle="좋아하는 걸 모두 골라주세요 (여러 개 가능)"
      molePose="love"
      onBack={handleBack}
      ctaLabel={isEditMode ? '수정 완료' : '완료'}
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.TasteGrid role="group" aria-label="좋아하는 음식 선택">
        {options.foodCards.map((item) => {
          const isSelected = tastes.includes(item.foodId);
          const fallbackImage = TASTE_IMAGES[item.foodId];
          const imageKey = item.imageUrl ? `${item.foodId}:${item.imageUrl}` : null;
          const isImageFailed = imageKey !== null && failedUrls.has(imageKey);
          const imageSrc = !isImageFailed && item.imageUrl ? item.imageUrl : fallbackImage;
          return (
            <S.TasteCard
              key={item.foodId}
              type="button"
              aria-pressed={isSelected}
              $selected={isSelected}
              onClick={() => handleToggleTaste(item.foodId)}
            >
              <S.ImageBox $selected={isSelected}>
                {imageSrc && (
                  <S.FoodImage
                    src={imageSrc}
                    alt=""
                    aria-hidden
                    onError={() => {
                      if (!imageKey || isImageFailed) return;
                      setFailedUrls((prev) => {
                        if (prev.has(imageKey)) return prev;
                        const next = new Set(prev);
                        next.add(imageKey);
                        return next;
                      });
                    }}
                  />
                )}
                <S.CheckBadge $selected={isSelected} aria-hidden>
                  {isSelected && <CheckIcon />}
                </S.CheckBadge>
              </S.ImageBox>
              <S.TasteLabel $selected={isSelected}>{item.name}</S.TasteLabel>
            </S.TasteCard>
          );
        })}
      </S.TasteGrid>
    </OnboardingLayout>
  );
}
