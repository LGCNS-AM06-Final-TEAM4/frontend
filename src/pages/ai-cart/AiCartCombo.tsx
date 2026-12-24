import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import EmptyState from '@/components/EmptyState';
import PageLoading from '@/components/PageLoading';
import { COMBO_EDIT_COPY, COMBO_TOAST_COPY } from '@/constants/aiCombo';
import { queryKeys } from '@/lib';
import { getCombo } from '@/services/comboService';
import { toast } from '@/stores/useToastStore';
import ComboEditor from './combo/ComboEditor';
import * as S from './AiCartCombo.styles';

const SAVE_MOCKS = ['save-error', 'conflict'] as const;
type SaveMock = (typeof SAVE_MOCKS)[number];

export default function AiCartCombo() {
  const { comboId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const mockParam = searchParams.get('mock');
  const saveMock =
    import.meta.env.DEV && SAVE_MOCKS.includes(mockParam as SaveMock)
      ? (mockParam as SaveMock)
      : null;
  const [reload, setReload] = useState({ comboId, count: 0 });
  const reloadCount = reload.comboId === comboId ? reload.count : 0;

  const {
    data: combo,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.combos.detail(comboId),
    queryFn: () => getCombo(comboId),
  });

  const reloadAfterConflict = async () => {
    const { data, isError } = await refetch();
    if (isError || !data) {
      toast(COMBO_TOAST_COPY.conflictReloadFailed, {
        type: 'danger',
        action: { label: COMBO_EDIT_COPY.retry, onClick: () => void reloadAfterConflict() },
      });
      return;
    }
    setReload({ comboId, count: reloadCount + 1 });
    toast(COMBO_TOAST_COPY.conflict);
  };

  if (isPending) return <PageLoading />;

  if (!combo) {
    return (
      <S.Centered>
        <EmptyState
          pose="surprised"
          title={COMBO_EDIT_COPY.loadError}
          action={{ label: COMBO_EDIT_COPY.retry, onClick: () => refetch() }}
        />
      </S.Centered>
    );
  }

  return (
    <ComboEditor
      key={`${comboId}-${reloadCount}`}
      combo={combo}
      saveMock={saveMock}
      warnAllergy={reloadCount === 0}
      onConflict={reloadAfterConflict}
    />
  );
}
