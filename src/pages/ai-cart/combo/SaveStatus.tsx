import AlertIcon from '@/assets/icons/alert.svg?react';
import CheckIcon from '@/assets/icons/check.svg?react';
import OfflineIcon from '@/assets/icons/offline.svg?react';
import SpinnerIcon from '@/assets/icons/spinner.svg?react';
import { SAVE_STATUS_COPY } from '@/constants/aiCombo';
import type { AutoSaveStatus } from '@/lib/autoSaver';
import * as S from './SaveStatus.styles';

const ICONS = {
  saving: SpinnerIcon,
  saved: CheckIcon,
  error: AlertIcon,
  offline: OfflineIcon,
} as const;

interface SaveStatusProps {
  status: AutoSaveStatus;
  savedToMyCombos: boolean;
  onRetry: () => void;
}

export default function SaveStatus({ status, savedToMyCombos, onRetry }: SaveStatusProps) {
  if (status === 'idle') {
    return (
      <S.Status $status="idle" $settled>
        {SAVE_STATUS_COPY.idle}
      </S.Status>
    );
  }
  if (status !== 'saving' && status !== 'saved' && status !== 'error' && status !== 'offline') {
    return <S.Empty aria-hidden />;
  }
  const Icon = ICONS[status];
  const content = (
    <>
      <S.Icon $status={status} aria-hidden>
        <Icon />
      </S.Icon>
      {status === 'saved' && savedToMyCombos
        ? SAVE_STATUS_COPY.savedToMyCombos
        : SAVE_STATUS_COPY[status]}
    </>
  );

  if (status === 'error') {
    return (
      <S.RetryButton type="button" onClick={onRetry}>
        {content}
      </S.RetryButton>
    );
  }

  return (
    <S.Status key={status} role="status" $status={status}>
      {content}
    </S.Status>
  );
}
