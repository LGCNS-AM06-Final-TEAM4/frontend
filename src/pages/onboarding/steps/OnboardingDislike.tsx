import { useLocation, useNavigate } from 'react-router';
import dislikeCilantro from '@/assets/onboarding/dislike-cilantro.svg';
import dislikeCucumber from '@/assets/onboarding/dislike-cucumber.svg';
import dislikeEggplant from '@/assets/onboarding/dislike-eggplant.svg';
import dislikeFish from '@/assets/onboarding/dislike-fish.svg';
import dislikeMushroom from '@/assets/onboarding/dislike-mushroom.svg';
import dislikeSpicy from '@/assets/onboarding/dislike-spicy.svg';
import Chip from '@/components/Chip';
import { DISLIKED_INGREDIENTS } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './OnboardingDislike.styles';

type DislikedIngredient = (typeof DISLIKED_INGREDIENTS)[number];

interface OnboardingNavState {
  fromOnboarding?: boolean;
}

const DISLIKE_ICONS: Record<DislikedIngredient, string> = {
  오이: dislikeCucumber,
  고수: dislikeCilantro,
  '매운 것': dislikeSpicy,
  가지: dislikeEggplant,
  버섯: dislikeMushroom,
  생선: dislikeFish,
};

export default function OnboardingDislike() {
  const navigate = useNavigate();
  const location = useLocation();
  const dislikes = useOnboardingStore((s) => s.dislikes);
  const toggleDislike = useOnboardingStore((s) => s.toggleDislike);

  const handleBack = () => {
    const state = location.state as OnboardingNavState | null;
    if (state?.fromOnboarding) {
      navigate(-1);
      return;
    }
    navigate(ROUTES.ONBOARDING_ALLERGY);
  };

  const handleNext = () => {
    navigate(ROUTES.ONBOARDING_HOUSEHOLD, { state: { fromOnboarding: true } });
  };

  return (
    <OnboardingLayout
      step={3}
      title={'그 밖에 피하는 게\n있나요?'}
      subtitle="못 먹는 재료를 골라요. 해당 없으면 그냥 다음을 눌러요"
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
          {DISLIKED_INGREDIENTS.map((ingredient) => {
            const isSelected = dislikes.includes(ingredient);
            return (
              <Chip
                key={ingredient}
                state={isSelected ? 'selected' : 'default'}
                leadingIcon={
                  <S.IngredientIcon src={DISLIKE_ICONS[ingredient]} alt="" aria-hidden />
                }
                onClick={() => toggleDislike(ingredient)}
              >
                {ingredient}
              </Chip>
            );
          })}
        </S.ChipGroup>
        <S.HelperText>카드에서 &apos;못 먹어요&apos;로도 추가할 수 있어요</S.HelperText>
      </S.DislikeCard>
    </OnboardingLayout>
  );
}
