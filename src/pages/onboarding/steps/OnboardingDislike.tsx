import { useNavigate } from 'react-router';
import Chip from '@/components/Chip';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { DISLIKE_ICONS } from '@/pages/onboarding/constants/assets';
import {
  toggleListItem,
  useEditDraft,
  useOnboardingEditMode,
} from '@/pages/onboarding/hooks/useOnboardingEditMode';
import { useOnboardingOptions } from '@/pages/onboarding/hooks/useOnboardingOptions';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingDislike.styles';

export default function OnboardingDislike() {
  const navigate = useNavigate();
  const { isEditMode, navigateBack, exitEditMode } = useOnboardingEditMode();
  const { data: options } = useOnboardingOptions();
  const storeDislikes = useOnboardingStore((s) => s.dislikes);
  const toggleDislike = useOnboardingStore((s) => s.toggleDislike);
  const commitAnswers = useOnboardingStore((s) => s.commitAnswers);

  const draft = useEditDraft(isEditMode, storeDislikes);
  const dislikes = draft.value;

  const handleToggleDislike = (ingredient: string) => {
    if (isEditMode) {
      draft.updateDraft((current) => toggleListItem(current, ingredient));
      return;
    }
    toggleDislike(ingredient);
  };

  const handleBack = () => {
    navigateBack(ROUTES.ONBOARDING_ALLERGY);
  };

  const handleNext = () => {
    if (isEditMode) {
      if (draft.hasDraft) {
        commitAnswers({ dislikes: draft.value });
      }
      exitEditMode();
      return;
    }
    navigate(ROUTES.ONBOARDING_HOUSEHOLD, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={3}
      mode={isEditMode ? 'edit' : 'onboarding'}
      title={'그 밖에 피하는 게\n있나요?'}
      subtitle={
        isEditMode
          ? '못 먹는 재료를 골라요. 해당 없으면 그대로 수정 완료를 눌러요'
          : '못 먹는 재료를 골라요. 해당 없으면 그냥 다음을 눌러요'
      }
      molePose="surprised"
      moleAspectRatio="7 / 6"
      onBack={handleBack}
      onCtaClick={handleNext}
    >
      <S.DislikeCard>
        <S.LabelRow>
          <S.CardTitle>못 먹는 재료</S.CardTitle>
          <S.OptionalBadge>선택</S.OptionalBadge>
        </S.LabelRow>
        <S.ChipGroup role="group" aria-label="못 먹는 재료 선택">
          {options.cannotEatIngredients.map((ingredient) => {
            const isSelected = dislikes.includes(ingredient.name);
            const iconSrc = DISLIKE_ICONS[ingredient.name];
            return (
              <Chip
                key={ingredient.semanticId}
                state={isSelected ? 'selected' : 'default'}
                leadingIcon={
                  iconSrc ? <S.IngredientIcon src={iconSrc} alt="" aria-hidden /> : undefined
                }
                onClick={() => handleToggleDislike(ingredient.name)}
              >
                {ingredient.name}
              </Chip>
            );
          })}
        </S.ChipGroup>
        <S.HelperText>카드에서 &apos;못 먹어요&apos;로도 추가할 수 있어요</S.HelperText>
      </S.DislikeCard>
    </OnboardingLayout>
  );
}
