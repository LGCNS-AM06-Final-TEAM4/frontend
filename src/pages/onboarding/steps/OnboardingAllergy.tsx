import { useRef, useState, type FormEvent } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CheckIcon from '@/assets/icons/check.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import SearchIcon from '@/assets/onboarding/icon-search.svg?react';
import Chip from '@/components/Chip';
import EmptyState from '@/components/EmptyState';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib/queryKeys';
import OnboardingLayout from '@/pages/onboarding/components/OnboardingLayout';
import {
  toggleListItem,
  useEditDraft,
  useOnboardingEditMode,
} from '@/pages/onboarding/hooks/useOnboardingEditMode';
import { onboardingService } from '@/services/onboardingService';
import { selectStepComplete, useOnboardingStore } from '@/stores/useOnboardingStore';
import { toast } from '@/stores/useToastStore';
import * as S from './OnboardingAllergy.styles';

const MAX_CUSTOM_ALLERGY_LENGTH = 30;

export default function OnboardingAllergy() {
  const navigate = useNavigate();
  const { isEditMode, navigateBack, exitEditMode } = useOnboardingEditMode();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [keyword, setKeyword] = useState('');
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [hasUserCollapsed, setHasUserCollapsed] = useState(false);
  const [prevHasHiddenAllergen, setPrevHasHiddenAllergen] = useState(false);
  const [customDraft, setCustomDraft] = useState<string | null>(null);

  const storeAllergies = useOnboardingStore((s) => s.allergies);
  const storeNoAllergy = useOnboardingStore((s) => s.noAllergy);
  const toggleAllergy = useOnboardingStore((s) => s.toggleAllergy);
  const setNoAllergy = useOnboardingStore((s) => s.setNoAllergy);
  const clearAllergies = useOnboardingStore((s) => s.clearAllergies);
  const commitAnswers = useOnboardingStore((s) => s.commitAnswers);

  const draft = useEditDraft(isEditMode, {
    allergies: storeAllergies,
    noAllergy: storeNoAllergy,
  });
  const { allergies, noAllergy } = draft.value;
  const isComplete = selectStepComplete.allergy(draft.value);

  const trimmedKeyword = keyword.trim();
  const isSearching = trimmedKeyword.length > 0;

  const {
    data: allergens = [],
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.onboarding.allergens(trimmedKeyword),
    queryFn: () => onboardingService.getAllergens(trimmedKeyword),
    placeholderData: keepPreviousData,
  });

  const majorAllergens = allergens.filter((item) => item.isMajor);
  const extraAllergens = allergens.filter((item) => !item.isMajor);
  const hasSelectedHiddenAllergen =
    !isSearching &&
    majorAllergens.length > 0 &&
    allergies.some((name) => !majorAllergens.some((item) => item.name === name));

  if (hasSelectedHiddenAllergen !== prevHasHiddenAllergen) {
    setPrevHasHiddenAllergen(hasSelectedHiddenAllergen);
    if (hasSelectedHiddenAllergen && !hasUserCollapsed) {
      setIsMoreOpen(true);
    }
  }

  const isNoResults = !isError && isSearching && !isFetching && allergens.length === 0;
  const initialCustomInput = isNoResults ? trimmedKeyword.slice(0, MAX_CUSTOM_ALLERGY_LENGTH) : '';
  const customInputValue = customDraft ?? initialCustomInput;
  const canAddCustom = customInputValue.trim().length > 0;

  const handleToggleAllergy = (allergy: string) => {
    if (isEditMode) {
      draft.updateDraft((current) => ({
        allergies: toggleListItem(current.allergies, allergy),
        noAllergy: false,
      }));
      return;
    }
    toggleAllergy(allergy);
  };

  const handleSetNoAllergy = (nextNoAllergy: boolean) => {
    if (isEditMode) {
      draft.updateDraft((current) =>
        nextNoAllergy
          ? { noAllergy: true, allergies: [] }
          : { noAllergy: false, allergies: current.allergies },
      );
      return;
    }
    setNoAllergy(nextNoAllergy);
  };

  const handleClearAllergies = () => {
    if (isEditMode) {
      draft.updateDraft((current) => ({ ...current, allergies: [] }));
      return;
    }
    clearAllergies();
  };

  const handleBack = () => {
    navigateBack(ROUTES.ONBOARDING_TYPE);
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
    navigate(ROUTES.ONBOARDING_DISLIKE, { state: { fromOnboarding: true } });
  };

  const handleToggleMore = () => {
    const nextOpen = !isMoreOpen;
    setIsMoreOpen(nextOpen);
    setHasUserCollapsed(!nextOpen);
  };

  const handleSearchChange = (value: string) => {
    setKeyword(value);
    setCustomDraft(null);
  };

  const handleClearSearch = () => {
    setKeyword('');
    setCustomDraft(null);
    searchInputRef.current?.focus();
  };

  const handleAddCustomAllergy = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = customInputValue.trim().replace(/\s+/g, ' ');
    if (!normalized) return;

    if (normalized.length > MAX_CUSTOM_ALLERGY_LENGTH) {
      toast(`최대 ${MAX_CUSTOM_ALLERGY_LENGTH}자까지 입력할 수 있어요`);
      return;
    }

    if (allergies.includes(normalized)) {
      toast('이미 선택한 식품이에요');
      return;
    }

    handleToggleAllergy(normalized);
    setCustomDraft('');
    if (isNoResults && normalized === initialCustomInput) {
      setKeyword('');
    }
  };

  const directInputSection = (
    <S.DirectInputSection onSubmit={handleAddCustomAllergy}>
      <S.DirectInputLabel htmlFor="custom-allergy-input">찾는 식품이 없나요?</S.DirectInputLabel>
      <S.DirectInputRow>
        <S.DirectInput
          id="custom-allergy-input"
          type="text"
          value={customInputValue}
          onChange={(event) =>
            setCustomDraft(event.target.value.slice(0, MAX_CUSTOM_ALLERGY_LENGTH))
          }
          placeholder="기타 알레르기 직접 입력"
          enterKeyHint="done"
          maxLength={MAX_CUSTOM_ALLERGY_LENGTH}
        />
        <S.AddButton type="submit" disabled={!canAddCustom}>
          추가
        </S.AddButton>
      </S.DirectInputRow>
    </S.DirectInputSection>
  );

  const renderAllergenSection = () => {
    if (isError) {
      return (
        <>
          <EmptyState
            size="inline"
            pose={null}
            title="알레르기 목록을 불러오지 못했어요"
            description="잠시 후 다시 시도해 주세요"
            action={{ label: '다시 시도', onClick: () => void refetch() }}
          />
          <S.Divider role="separator" />
          {directInputSection}
        </>
      );
    }

    if (isSearching) {
      return (
        <>
          {isNoResults ? (
            <EmptyState
              size="inline"
              pose={null}
              title="찾는 식품이 없어요"
              description="아래에 직접 입력해서 추가해 주세요"
            />
          ) : (
            <>
              <S.ResultCount>검색 결과 {allergens.length}개</S.ResultCount>
              <S.ChipGroup role="group" aria-label="검색된 알레르기 식품">
                {allergens.map((item) => (
                  <Chip
                    key={item.allergenCode}
                    state={allergies.includes(item.name) ? 'selected' : 'default'}
                    onClick={() => handleToggleAllergy(item.name)}
                  >
                    {item.name}
                  </Chip>
                ))}
              </S.ChipGroup>
            </>
          )}
          <S.Divider role="separator" />
          {directInputSection}
        </>
      );
    }

    return (
      <>
        <S.ChipGroup role="group" aria-label="주요 알레르기 식품">
          {majorAllergens.map((item) => (
            <Chip
              key={item.allergenCode}
              state={allergies.includes(item.name) ? 'selected' : 'default'}
              onClick={() => handleToggleAllergy(item.name)}
            >
              {item.name}
            </Chip>
          ))}
        </S.ChipGroup>

        {extraAllergens.length > 0 && (
          <>
            <S.AccordionButton type="button" aria-expanded={isMoreOpen} onClick={handleToggleMore}>
              <span>
                {isMoreOpen ? '다른 식품 접기' : `다른 식품 더 보기 (${extraAllergens.length})`}
              </span>
              <S.Chevron $open={isMoreOpen} aria-hidden>
                <BackIcon />
              </S.Chevron>
            </S.AccordionButton>

            {isMoreOpen && (
              <>
                <S.ChipGroup role="group" aria-label="기타 알레르기 식품">
                  {extraAllergens.map((item) => (
                    <Chip
                      key={item.allergenCode}
                      state={allergies.includes(item.name) ? 'selected' : 'default'}
                      onClick={() => handleToggleAllergy(item.name)}
                    >
                      {item.name}
                    </Chip>
                  ))}
                </S.ChipGroup>
                {directInputSection}
              </>
            )}
          </>
        )}
        <S.Divider role="separator" />
      </>
    );
  };

  return (
    <OnboardingLayout
      step={2}
      mode={isEditMode ? 'edit' : 'onboarding'}
      title={'피해야 하는 식품이\n있나요?'}
      subtitle="홈 추천에서 제외하고, AI 조합에선 미리 알려드려요"
      molePose="detective"
      onBack={handleBack}
      ctaDisabled={!isComplete}
      onCtaClick={handleNext}
    >
      <S.SearchBox $filled={isSearching}>
        <S.SearchIconBox $active={isSearching} aria-hidden>
          <SearchIcon />
        </S.SearchIconBox>
        <S.SearchInput
          ref={searchInputRef}
          type="search"
          value={keyword}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="식품명을 검색해 주세요"
          aria-label="알레르기 식품명 검색"
          enterKeyHint="search"
        />
        {isSearching && (
          <S.ClearButton type="button" aria-label="검색어 지우기" onClick={handleClearSearch}>
            <CloseIcon />
          </S.ClearButton>
        )}
      </S.SearchBox>

      {renderAllergenSection()}

      <S.NoAllergyButton
        type="button"
        role="checkbox"
        aria-checked={noAllergy}
        $dimmed={allergies.length > 0}
        onClick={() => handleSetNoAllergy(!noAllergy)}
      >
        <S.CheckboxBox $checked={noAllergy} aria-hidden>
          {noAllergy && <CheckIcon />}
        </S.CheckboxBox>
        <S.NoAllergyLabel>알레르기가 없어요</S.NoAllergyLabel>
      </S.NoAllergyButton>

      <S.SummaryCard $radius={24}>
        <S.SummaryHeader>
          <S.SummaryTitle>선택한 항목 ({allergies.length})</S.SummaryTitle>
          <S.ResetButton
            type="button"
            disabled={allergies.length === 0}
            onClick={handleClearAllergies}
          >
            초기화
          </S.ResetButton>
        </S.SummaryHeader>
        {allergies.length === 0 ? (
          <S.SummaryEmpty>
            {noAllergy
              ? '아직 고른 항목이 없어요'
              : "알레르기가 없다면 '알레르기가 없어요'를 체크해 주세요"}
          </S.SummaryEmpty>
        ) : (
          <S.SelectedChipGroup>
            {allergies.map((item) => (
              <Chip
                key={item}
                size="S"
                state="soft"
                trailingIcon={<CloseIcon />}
                aria-label={`${item} 제거`}
                onClick={() => handleToggleAllergy(item)}
              >
                {item}
              </Chip>
            ))}
          </S.SelectedChipGroup>
        )}
      </S.SummaryCard>
    </OnboardingLayout>
  );
}
