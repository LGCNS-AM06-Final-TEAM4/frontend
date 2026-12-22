import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import dislikeCilantro from '@/assets/onboarding/dislike-cilantro.svg';
import dislikeCucumber from '@/assets/onboarding/dislike-cucumber.svg';
import dislikeEggplant from '@/assets/onboarding/dislike-eggplant.svg';
import dislikeFish from '@/assets/onboarding/dislike-fish.svg';
import dislikeMushroom from '@/assets/onboarding/dislike-mushroom.svg';
import dislikeSpicy from '@/assets/onboarding/dislike-spicy.svg';
import EditIcon from '@/assets/onboarding/icon-edit.svg?react';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import {
  COOKING_FREQUENCIES,
  HOUSEHOLD_SIZES,
  SHOPPING_TYPES,
  TASTES,
} from '@/constants/onboarding';
import { ROUTES } from '@/constants/routes';
import { onboardingService, type SaveOnboardingPayload } from '@/services/onboardingService';
import {
  selectStepComplete,
  useOnboardingStore,
  type OnboardingAnswers,
} from '@/stores/useOnboardingStore';
import { useToastStore } from '@/stores/useToastStore';
import * as S from './OnboardingDone.styles';

type OnboardingEditTarget =
  'type' | 'household' | 'cookingFrequency' | 'allergy' | 'dislike' | 'taste';

const RETRY_POPSTATE_TIMEOUT_MS = 1500;

const EDIT_ROUTE_BY_TARGET: Record<OnboardingEditTarget, string> = {
  type: ROUTES.ONBOARDING_TYPE,
  household: ROUTES.ONBOARDING_HOUSEHOLD,
  cookingFrequency: ROUTES.ONBOARDING_HOUSEHOLD,
  allergy: ROUTES.ONBOARDING_ALLERGY,
  dislike: ROUTES.ONBOARDING_DISLIKE,
  taste: ROUTES.ONBOARDING_TASTE,
};

const DISLIKE_ICONS: Record<string, string> = {
  오이: dislikeCucumber,
  고수: dislikeCilantro,
  '매운 것': dislikeSpicy,
  가지: dislikeEggplant,
  버섯: dislikeMushroom,
  생선: dislikeFish,
};

function findLabel<T extends readonly { value: string; label: string }[]>(
  items: T,
  value: string | null,
): string {
  if (!value) return '미선택';
  return items.find((item) => item.value === value)?.label ?? '미선택';
}

function getFirstIncompleteStepRoute(answers: OnboardingAnswers): string | null {
  if (!selectStepComplete.type(answers)) return ROUTES.ONBOARDING_TYPE;
  if (!selectStepComplete.allergy(answers)) return ROUTES.ONBOARDING_ALLERGY;
  if (!selectStepComplete.household(answers)) return ROUTES.ONBOARDING_HOUSEHOLD;
  if (!selectStepComplete.taste(answers)) return ROUTES.ONBOARDING_TASTE;
  return null;
}

function getOverlayHistoryKey(): unknown {
  return (window.history.state as { __overlay?: unknown } | null)?.__overlay;
}

export default function OnboardingDone() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const footerRef = useRef<HTMLElement>(null);
  const isSavedRef = useRef(false);
  const closingOverlayKeyRef = useRef<unknown>(undefined);
  const retryPendingRef = useRef(false);
  const retryCleanupRef = useRef<(() => void) | null>(null);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [isWaitingRetry, setIsWaitingRetry] = useState(false);

  const shoppingType = useOnboardingStore((s) => s.shoppingType);
  const situations = useOnboardingStore((s) => s.situations);
  const allergies = useOnboardingStore((s) => s.allergies);
  const noAllergy = useOnboardingStore((s) => s.noAllergy);
  const dislikes = useOnboardingStore((s) => s.dislikes);
  const householdSize = useOnboardingStore((s) => s.householdSize);
  const cookingFrequency = useOnboardingStore((s) => s.cookingFrequency);
  const tastes = useOnboardingStore((s) => s.tastes);
  const reset = useOnboardingStore((s) => s.reset);
  const setToastInset = useToastStore((s) => s.setBottomInset);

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

  useEffect(() => {
    return () => {
      retryCleanupRef.current?.();
      retryCleanupRef.current = null;
      retryPendingRef.current = false;
    };
  }, []);

  const saveMutation = useMutation({
    mutationFn: ({
      payload,
      idempotencyKey,
    }: {
      payload: SaveOnboardingPayload;
      idempotencyKey: string;
    }) => onboardingService.saveOnboarding(payload, idempotencyKey, { mockError }),
    onSuccess: () => {
      isSavedRef.current = true;
      setIsErrorModalOpen(false);
      reset();
      navigate(ROUTES.HOME, { replace: true });
    },
    onError: () => {
      setIsErrorModalOpen(true);
    },
  });

  const executeSave = useCallback(() => {
    if (saveMutation.isPending) return;
    const state = useOnboardingStore.getState();
    if (getFirstIncompleteStepRoute(state) !== null) return;

    const idempotencyKey = state.ensureIdempotencyKey();
    saveMutation.mutate({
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
  }, [saveMutation]);

  const executeSaveRef = useRef(executeSave);
  useEffect(() => {
    executeSaveRef.current = executeSave;
  });

  const handleEdit = (target: OnboardingEditTarget) => {
    navigate(`${EDIT_ROUTE_BY_TARGET[target]}?mode=edit`, {
      state: {
        fromOnboarding: true,
        editTarget: target,
        returnTo: ROUTES.ONBOARDING_DONE,
      },
    });
  };

  const handleErrorModalOpenChange = (open: boolean) => {
    if (!open) {
      const currentOverlayKey = getOverlayHistoryKey();
      if (currentOverlayKey !== undefined) {
        closingOverlayKeyRef.current = currentOverlayKey;
      }
    }
    setIsErrorModalOpen(open);
  };

  const requestSave = (deferWhenNoOverlay = false) => {
    if (saveMutation.isPending || retryPendingRef.current || !isAllRequiredComplete) return;

    const closingOverlayKey = closingOverlayKeyRef.current;
    if (closingOverlayKey !== undefined && getOverlayHistoryKey() === closingOverlayKey) {
      retryPendingRef.current = true;
      setIsWaitingRetry(true);

      let settled = false;

      const clearPendingWait = () => {
        window.removeEventListener('popstate', handlePopState);
        window.clearTimeout(timeoutTimer);
        retryCleanupRef.current = null;
      };

      const finishAndSave = () => {
        if (settled) return;
        settled = true;
        clearPendingWait();
        closingOverlayKeyRef.current = undefined;
        retryPendingRef.current = false;
        setIsWaitingRetry(false);
        executeSaveRef.current();
      };

      const abortWithoutSave = () => {
        if (settled) return;
        settled = true;
        clearPendingWait();
        retryPendingRef.current = false;
        setIsWaitingRetry(false);
      };

      const handlePopState = () => {
        if (getOverlayHistoryKey() !== closingOverlayKey) {
          finishAndSave();
        }
      };

      window.addEventListener('popstate', handlePopState);
      const timeoutTimer = window.setTimeout(() => {
        if (getOverlayHistoryKey() !== closingOverlayKey) {
          finishAndSave();
        } else {
          abortWithoutSave();
        }
      }, RETRY_POPSTATE_TIMEOUT_MS);

      retryCleanupRef.current = () => {
        settled = true;
        clearPendingWait();
      };
      return;
    }

    closingOverlayKeyRef.current = undefined;

    if (deferWhenNoOverlay) {
      retryPendingRef.current = true;
      setIsWaitingRetry(true);

      let settled = false;
      const nextTickTimer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        retryCleanupRef.current = null;
        retryPendingRef.current = false;
        setIsWaitingRetry(false);
        executeSaveRef.current();
      }, 0);

      retryCleanupRef.current = () => {
        settled = true;
        window.clearTimeout(nextTickTimer);
        retryCleanupRef.current = null;
      };
      return;
    }

    executeSave();
  };

  const handleSave = () => {
    requestSave();
  };

  const handleRetry = () => {
    if (saveMutation.isPending || retryPendingRef.current || !isAllRequiredComplete) return;

    const currentOverlayKey = getOverlayHistoryKey();
    if (currentOverlayKey !== undefined) {
      closingOverlayKeyRef.current = currentOverlayKey;
    }

    setIsErrorModalOpen(false);
    requestSave(currentOverlayKey === undefined);
  };

  const isSaving = saveMutation.isPending || isWaitingRetry;
  const shoppingTypeLabel = findLabel(SHOPPING_TYPES, shoppingType);
  const householdSizeLabel = findLabel(HOUSEHOLD_SIZES, householdSize);
  const cookingFrequencyLabel = findLabel(COOKING_FREQUENCIES, cookingFrequency);
  const tasteLabels = tastes
    .map((taste) => TASTES.find((item) => item.value === taste)?.label)
    .filter((label) => label !== undefined);

  return (
    <S.Page>
      <S.Content>
        <S.Hero>
          <S.Halo>
            <MoleSticker pose="excited" width="10rem" />
          </S.Halo>
          <S.TitleGroup>
            <S.Title>준비 끝!</S.Title>
            <S.Subtitle>취향에 맞춘 첫 카드를 골라뒀어요</S.Subtitle>
          </S.TitleGroup>
        </S.Hero>

        <S.Summary>
          <S.Section>
            <S.SectionLabel>나에 대해</S.SectionLabel>
            <S.SummaryCard $radius={24}>
              <S.SummaryRow>
                <S.RowLabel>장보기 유형</S.RowLabel>
                <S.RowValue>{shoppingTypeLabel}</S.RowValue>
                <S.EditButton
                  type="button"
                  aria-label="장보기 유형 수정"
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
                  type="button"
                  aria-label="우리 집 인원 수정"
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
                  type="button"
                  aria-label="요리 빈도 수정"
                  onClick={() => handleEdit('cookingFrequency')}
                >
                  <EditIcon />
                </S.EditButton>
              </S.SummaryRow>
            </S.SummaryCard>
          </S.Section>

          <S.Section>
            <S.SectionLabel>가리는 재료</S.SectionLabel>
            <S.SummaryCard $radius={24}>
              <S.SummaryBlock>
                <S.BlockHeader>
                  <S.RowLabel>알레르기</S.RowLabel>
                  <S.EditButton
                    type="button"
                    aria-label="알레르기 수정"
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
                    type="button"
                    aria-label="못 먹는 재료 수정"
                    onClick={() => handleEdit('dislike')}
                  >
                    <EditIcon />
                  </S.EditButton>
                </S.BlockHeader>
                {dislikes.length > 0 ? (
                  <S.ChipGroup>
                    {dislikes.map((item) => {
                      const iconSrc = DISLIKE_ICONS[item];
                      return (
                        <S.DislikeTag key={item}>
                          {iconSrc && <S.IngredientIcon src={iconSrc} alt="" aria-hidden />}
                          {item}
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
            <S.LikesCard $radius={24}>
              <S.LikesText>
                {tasteLabels.length > 0 ? tasteLabels.join(', ') : '선택 안 함'}
              </S.LikesText>
              <S.EditButton
                type="button"
                aria-label="좋아하는 음식 수정"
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
        <Button fullWidth disabled={!isAllRequiredComplete || isSaving} onClick={handleSave}>
          {isSaving ? '저장 중...' : '시작하기'}
        </Button>
      </S.Footer>

      <Modal
        open={isErrorModalOpen}
        onOpenChange={handleErrorModalOpenChange}
        title="설정을 저장하지 못했어요"
        description="잠시 후 다시 시도해 주세요"
        cancelLabel="닫기"
        confirmLabel="다시 시도"
        onConfirm={handleRetry}
      />
    </S.Page>
  );
}
