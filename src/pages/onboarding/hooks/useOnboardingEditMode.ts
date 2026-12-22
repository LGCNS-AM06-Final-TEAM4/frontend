import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '@/constants/routes';

export interface OnboardingNavState {
  fromOnboarding?: boolean;
  editTarget?: string;
  returnTo?: string;
}

function resolveReturnTo(returnTo: unknown): string {
  if (typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
    return returnTo;
  }
  return ROUTES.ONBOARDING_DONE;
}

function resolveFocusTarget(value: string | null): 'household' | 'cookingFrequency' | undefined {
  if (value === 'household' || value === 'cookingFrequency') {
    return value;
  }
  return undefined;
}

function canGoBackInAppHistory(): boolean {
  const historyState = window.history.state as { idx?: unknown } | null;
  return typeof historyState?.idx === 'number' && historyState.idx > 0;
}

export function toggleListItem<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

export function useOnboardingEditMode() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isEditMode = searchParams.get('mode') === 'edit';
  const navState = location.state as OnboardingNavState | null;
  const returnTo = resolveReturnTo(navState?.returnTo);
  const editTarget = resolveFocusTarget(searchParams.get('focus')) ?? navState?.editTarget;

  const exitEditMode = () => {
    if (
      navState?.fromOnboarding &&
      returnTo === ROUTES.ONBOARDING_DONE &&
      canGoBackInAppHistory()
    ) {
      navigate(-1);
      return;
    }
    navigate(returnTo, { replace: true });
  };

  const navigateBack = (fallbackRoute: string) => {
    if (isEditMode) {
      exitEditMode();
      return;
    }

    if (navState?.fromOnboarding && canGoBackInAppHistory()) {
      navigate(-1);
      return;
    }
    navigate(fallbackRoute);
  };

  return {
    isEditMode,
    editTarget,
    navigateBack,
    exitEditMode,
  };
}

export function useEditDraft<T>(isEditMode: boolean, committedValue: T) {
  const [draftState, setDraftState] = useState<{ active: boolean; value: T | null }>({
    active: isEditMode,
    value: null,
  });

  if (draftState.active !== isEditMode) {
    setDraftState({ active: isEditMode, value: null });
  }

  const value = isEditMode && draftState.value !== null ? draftState.value : committedValue;
  const hasDraft = isEditMode && draftState.value !== null;

  const updateDraft = (updater: (current: T) => T) => {
    setDraftState((prev) => ({
      active: isEditMode,
      value: updater(prev.active && prev.value !== null ? prev.value : committedValue),
    }));
  };

  return { value, hasDraft, updateDraft };
}
