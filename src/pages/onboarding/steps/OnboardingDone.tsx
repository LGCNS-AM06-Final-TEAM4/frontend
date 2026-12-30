import { useCallback, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import EditIcon from '@/assets/onboarding/icon-edit.svg?react';
import Button from '@/components/Button';
import MoleSticker from '@/components/MoleSticker';
import { HOUSEHOLD_SIZES } from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import { queryKeys, toApiError } from '@/lib';
import { DISLIKE_ICONS } from '@/pages/onboarding/constants/assets';
import { useOnboardingEditMode } from '@/pages/onboarding/hooks/useOnboardingEditMode';
import {
  OPTIONS_STALE_TIME_MS,
  useOnboardingOptions,
} from '@/pages/onboarding/hooks/useOnboardingOptions';
import {
  isOnboardingMock,
  onboardingService,
  type SaveOnboardingPayload,
} from '@/services/onboardingService';
import {
  selectStepComplete,
  useOnboardingStore,
  type OnboardingAnswers,
} from '@/stores/useOnboardingStore';
import { toast, useToastStore } from '@/stores/useToastStore';
import * as S from './OnboardingDone.styles';

type OnboardingEditTarget =
  'type' | 'household' | 'cookingFrequency' | 'allergy' | 'dislike' | 'taste';

const EDIT_ROUTE_BY_TARGET: Record<OnboardingEditTarget, string> = {
  type: ROUTES.ONBOARDING_TYPE,
  household: ROUTES.ONBOARDING_HOUSEHOLD,
  cookingFrequency: ROUTES.ONBOARDING_HOUSEHOLD,
  allergy: ROUTES.ONBOARDING_ALLERGY,
  dislike: ROUTES.ONBOARDING_DISLIKE,
  taste: ROUTES.ONBOARDING_TASTE,
};

const SAVE_FAILED_MESSAGE = '저장하지 못했어요. 다시 시도해 주세요';
const ALREADY_ONBOARDED_CODE = 'ALREADY_ONBOARDED';
const ALREADY_ONBOARDED_MESSAGE = '이미 온보딩이 완료되었어요. 취향 관리에서 수정할 수 있어요';

function findLabelByCode<T extends readonly { code: string; label: string }[]>(
  items: T,
  code: string | null,
): string {
  if (!code) return '미선택';
  return items.find((item) => item.code === code)?.label ?? '미선택';
}

function findHouseholdLabel(value: string | null): string {
  if (!value) return '미선택';
  return HOUSEHOLD_SIZES.find((item) => item.value === value)?.label ?? value;
}

function getFirstIncompleteStepRoute(answers: OnboardingAnswers): string | null {
  if (!selectStepComplete.type(answers)) return ROUTES.ONBOARDING_TYPE;
  if (!selectStepComplete.allergy(answers)) return ROUTES.ONBOARDING_ALLERGY;
  if (!selectStepComplete.household(answers)) return ROUTES.ONBOARDING_HOUSEHOLD;
  if (!selectStepComplete.taste(answers)) return ROUTES.ONBOARDING_TASTE;
  return null;
}

export default function OnboardingDone() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { navigateBack } = useOnboardingEditMode();
  const optionsQuery = useOnboardingOptions();
  const options = optionsQuery.data;
  const footerRef = useRef<HTMLElement>(null);
  const isMountedRef = useRef(true);
  const isSavedRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const errorToastIdRef = useRef<number | null>(null);

  const shoppingType = useOnboardingStore((s) => s.shoppingType);
  const situations = useOnboardingStore((s) => s.situations);
  const allergies = useOnboardingStore((s) => s.allergies);
  const noAllergy = useOnboardingStore((s) => s.noAllergy);
  const dislikes = useOnboardingStore((s) => s.dislikes);
  const householdSize = useOnboardingStore((s) => s.householdSize);
  const cookingFrequency = useOnboardingStore((s) => s.cookingFrequency);
  const tastes = useOnboardingStore((s) => s.tastes);
  const reset = useOnboardingStore((s) => s.reset);
  const hideToast = useToastStore((s) => s.hide);
  const setToastInset = useToastStore((s) => s.setBottomInset);

  const cachedUser = queryClient.getQueryData<{ nickname?: string }>(queryKeys.user.me());
  const nickname = cachedUser?.nickname?.trim();
  const subtitle = nickname
    ? `${nickname}님에게 맞춘 첫 카드를 골라뒀어요`
    : '취향에 맞춘 첫 카드를 골라뒀어요';

  const firstIncompleteRoute = getFirstIncompleteStepRoute({
    shoppingType,
    situations,
    allergies,
    noAllergy,
    dislikes,
    householdSize,
    cookingFrequency,
    tastes,
  });
  const isAllRequiredComplete = firstIncompleteRoute === null;
  const isWaitingDislikeOptions =
    !isOnboardingMock() &&
    dislikes.length > 0 &&
    optionsQuery.isFetching &&
    optionsQuery.dataUpdatedAt === 0;

  const mockParam = import.meta.env.DEV ? searchParams.get('mock') : null;
  const mockError =
    mockParam === 'error' ? 'always' : mockParam === 'error-once' ? 'once' : undefined;

  useEffect(() => {
    if (isSavedRef.current) return;
    if (firstIncompleteRoute) {
      navigate(firstIncompleteRoute, { replace: true });
    }
  }, [firstIncompleteRoute, navigate]);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new ResizeObserver(() => setToastInset(footer.offsetHeight));
    observer.observe(footer);
    return () => {
      observer.disconnect();
      setToastInset(0);
    };
  }, [setToastInset]);

  const executeSaveRef = useRef<() => void>(() => {});

  const saveMutation = useMutation({
    mutationFn: async ({
      payload,
      idempotencyKey,
    }: {
      payload: SaveOnboardingPayload;
      idempotencyKey: string;
    }) => {
      const allergenCatalog =
        !payload.noAllergy && payload.allergies.length > 0
          ? await queryClient
              .ensureQueryData({
                queryKey: queryKeys.onboarding.allergens(''),
                queryFn: () => onboardingService.getAllergens(''),
              })
              .catch(() => undefined)
          : undefined;
      const resolvedOptions =
        !isOnboardingMock() && payload.dislikes.length > 0
          ? await queryClient.fetchQuery({
              queryKey: queryKeys.onboarding.options(),
              queryFn: () => onboardingService.getOptions(),
              staleTime: OPTIONS_STALE_TIME_MS,
            })
          : options;
      return onboardingService.saveOnboarding(payload, idempotencyKey, {
        mockError,
        allergenCatalog,
        dislikeOptions: resolvedOptions.cannotEatIngredients,
      });
    },
    onSuccess: () => {
      isSavedRef.current = true;
      if (errorToastIdRef.current !== null) {
        hideToast(errorToastIdRef.current);
        errorToastIdRef.current = null;
      }
      reset();
      if (!isMountedRef.current) return;
      navigate(ROUTES.HOME, { replace: true });
    },
    onError: (error) => {
      if (toApiError(error).code === ALREADY_ONBOARDED_CODE) {
        isSavedRef.current = true;
        if (errorToastIdRef.current !== null) {
          hideToast(errorToastIdRef.current);
          errorToastIdRef.current = null;
        }
        reset();
        if (!isMountedRef.current) return;
        toast(ALREADY_ONBOARDED_MESSAGE);
        navigate(ROUTES.HOME, { replace: true });
        return;
      }

      if (!isMountedRef.current) return;
      errorToastIdRef.current = toast(SAVE_FAILED_MESSAGE, {
        type: 'danger',
        action: {
          label: '다시 시도',
          onClick: () => executeSaveRef.current(),
        },
      });
    },
    onSettled: () => {
      isSubmittingRef.current = false;
    },
  });

  const { mutate: saveOnboardingMutate } = saveMutation;

  const executeSave = useCallback(() => {
    if (isSubmittingRef.current) return;
    const state = useOnboardingStore.getState();
    if (getFirstIncompleteStepRoute(state) !== null) return;

    if (errorToastIdRef.current !== null) {
      hideToast(errorToastIdRef.current);
      errorToastIdRef.current = null;
    }

    isSubmittingRef.current = true;
    const idempotencyKey = state.ensureIdempotencyKey();
    saveOnboardingMutate({
      payload: {
        shoppingType: state.shoppingType,
        situations: state.situations,
        allergies: state.allergies,
        noAllergy: state.noAllergy,
        dislikes: state.dislikes,
        householdSize: state.householdSize,
        cookingFrequency: state.cookingFrequency,
        tastes: state.tastes,
      },
      idempotencyKey,
    });
  }, [hideToast, saveOnboardingMutate]);

  useEffect(() => {
    executeSaveRef.current = executeSave;
    return () => {
      executeSaveRef.current = () => {};
    };
  }, [executeSave]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (errorToastIdRef.current !== null) {
        hideToast(errorToastIdRef.current);
        errorToastIdRef.current = null;
      }
    };
  }, [hideToast]);

  const handleBack = () => {
    if (saveMutation.isPending || isSubmittingRef.current) return;
    navigateBack(ROUTES.ONBOARDING_TASTE);
  };

  const handleEdit = (target: OnboardingEditTarget) => {
    if (saveMutation.isPending || isSubmittingRef.current) return;
    navigate(`${EDIT_ROUTE_BY_TARGET[target]}?mode=edit`, {
      state: {
        fromOnboarding: true,
        editTarget: target,
        returnTo: ROUTES.ONBOARDING_DONE,
      },
    });
  };

  const shoppingTypeLabel = findLabelByCode(options.shoppingTypes, shoppingType);
  const householdSizeLabel = findHouseholdLabel(householdSize);
  const cookingFrequencyLabel = findLabelByCode(options.cookingFrequencies, cookingFrequency);
  const displayedDislikes = dislikes.reduce<{ semanticId: string; name: string }[]>((acc, item) => {
    const matched = options.cannotEatIngredients.find(
      (option) => option.name === item || option.semanticId === item,
    );
    if (!matched || acc.some((entry) => entry.semanticId === matched.semanticId)) {
      return acc;
    }
    acc.push(matched);
    return acc;
  }, []);
  const tasteLabels = tastes
    .map((taste) => options.foodCards.find((item) => item.foodId === taste)?.name)
    .filter((label): label is string => label !== undefined);

  return (
    <S.Page>
      <S.Header>
        <S.BackButton
          size="M"
          aria-label="이전 단계로 이동"
          disabled={saveMutation.isPending}
          onClick={handleBack}
        >
          <BackIcon />
        </S.BackButton>
      </S.Header>

      <S.Content>
        <S.Hero>
          <S.Halo>
            <MoleSticker pose="excited" width="10rem" />
          </S.Halo>
          <S.TitleGroup>
            <S.Title>준비 끝!</S.Title>
            <S.Subtitle>{subtitle}</S.Subtitle>
          </S.TitleGroup>
        </S.Hero>

        <S.Summary>
          <S.Section>
            <S.SectionLabel>나에 대해</S.SectionLabel>
            <S.SummaryCard>
              <S.SummaryRow>
                <S.RowLabel>장보기 유형</S.RowLabel>
                <S.RowValue>{shoppingTypeLabel}</S.RowValue>
                <S.EditButton
                  size="M"
                  aria-label="장보기 유형 수정"
                  disabled={saveMutation.isPending}
                  onClick={() => handleEdit('type')}
                >
                  <EditIcon />
                </S.EditButton>
              </S.SummaryRow>
              <S.Divider />
              <S.SummaryRow>
                <S.RowLabel>우리 집 인원</S.RowLabel>
                <S.RowValue>{householdSizeLabel}</S.RowValue>
                <S.EditButton
                  size="M"
                  aria-label="우리 집 인원 수정"
                  disabled={saveMutation.isPending}
                  onClick={() => handleEdit('household')}
                >
                  <EditIcon />
                </S.EditButton>
              </S.SummaryRow>
              <S.Divider />
              <S.SummaryRow>
                <S.RowLabel>요리</S.RowLabel>
                <S.RowValue>{cookingFrequencyLabel}</S.RowValue>
                <S.EditButton
                  size="M"
                  aria-label="요리 빈도 수정"
                  disabled={saveMutation.isPending}
                  onClick={() => handleEdit('cookingFrequency')}
                >
                  <EditIcon />
                </S.EditButton>
              </S.SummaryRow>
            </S.SummaryCard>
          </S.Section>

          <S.Section>
            <S.SectionLabel>가리는 재료</S.SectionLabel>
            <S.SummaryCard>
              <S.SummaryBlock>
                <S.BlockHeader>
                  <S.RowLabel>알레르기</S.RowLabel>
                  <S.EditButton
                    size="M"
                    aria-label="알레르기 수정"
                    disabled={saveMutation.isPending}
                    onClick={() => handleEdit('allergy')}
                  >
                    <EditIcon />
                  </S.EditButton>
                </S.BlockHeader>
                {allergies.length > 0 ? (
                  <S.ChipGroup>
                    {allergies.map((item) => (
                      <S.AllergyTag key={item}>
                        <S.DangerDot aria-hidden />
                        {item}
                      </S.AllergyTag>
                    ))}
                  </S.ChipGroup>
                ) : (
                  <S.EmptyValue>없음</S.EmptyValue>
                )}
              </S.SummaryBlock>
              <S.Divider />
              <S.SummaryBlock>
                <S.BlockHeader>
                  <S.RowLabel>못 먹는 재료</S.RowLabel>
                  <S.EditButton
                    size="M"
                    aria-label="못 먹는 재료 수정"
                    disabled={saveMutation.isPending}
                    onClick={() => handleEdit('dislike')}
                  >
                    <EditIcon />
                  </S.EditButton>
                </S.BlockHeader>
                {displayedDislikes.length > 0 ? (
                  <S.ChipGroup>
                    {displayedDislikes.map((item) => {
                      const iconSrc = DISLIKE_ICONS[item.name];
                      return (
                        <S.DislikeTag key={item.semanticId}>
                          {iconSrc && <S.IngredientIcon src={iconSrc} alt="" aria-hidden />}
                          {item.name}
                        </S.DislikeTag>
                      );
                    })}
                  </S.ChipGroup>
                ) : (
                  <S.EmptyValue>없음</S.EmptyValue>
                )}
              </S.SummaryBlock>
            </S.SummaryCard>
          </S.Section>

          <S.Section>
            <S.SectionLabel>좋아하는 음식</S.SectionLabel>
            <S.LikesCard>
              <S.LikesText>
                {tasteLabels.length > 0 ? tasteLabels.join(', ') : '선택 안 함'}
              </S.LikesText>
              <S.EditButton
                size="M"
                aria-label="좋아하는 음식 수정"
                disabled={saveMutation.isPending}
                onClick={() => handleEdit('taste')}
              >
                <EditIcon />
              </S.EditButton>
            </S.LikesCard>
          </S.Section>
        </S.Summary>

        <S.Note>
          {'인원, 요리 빈도, 알레르기, 못 먹는 재료는\n마이 › 취향 관리에서 바꿀 수 있어요'}
        </S.Note>
      </S.Content>

      <S.Footer ref={footerRef}>
        <Button
          fullWidth
          disabled={!isAllRequiredComplete || saveMutation.isPending || isWaitingDislikeOptions}
          onClick={executeSave}
        >
          {saveMutation.isPending ? '저장 중...' : '시작하기'}
        </Button>
      </S.Footer>
    </S.Page>
  );
}
