import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Checkbox from '@/components/Checkbox';
import Modal from '@/components/Modal';
import { toast } from '@/components/Toast';
import { MYPAGE_COPY } from '@/constants/mypage';
import { queryKeys } from '@/lib';
import { withdrawAccount } from '@/services/mypageService';
import { useAuthStore } from '@/stores/useAuthStore';
import * as S from '../MyPage.styles';

interface WithdrawModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  combosCount: number | null;
  wishesCount: number | null;
  onWithdrawn: () => void;
  onAfterClose?: () => void;
}

const WITHDRAW_MUTATION_KEY = [...queryKeys.user.all, 'withdraw'] as const;

const formatCount = (count: number | null) =>
  count !== null ? `${count}개` : MYPAGE_COPY.withdraw.allLabel;

export default function WithdrawModal({
  open,
  onOpenChange,
  combosCount,
  wishesCount,
  onWithdrawn,
  onAfterClose,
}: WithdrawModalProps) {
  const queryClient = useQueryClient();
  const mountedRef = useRef(true);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const mutation = useMutation({
    mutationKey: WITHDRAW_MUTATION_KEY,
    mutationFn: withdrawAccount,
    onSuccess: () => {
      if (!mountedRef.current) {
        useAuthStore.getState().clearSession();
        queryClient.clear();
      }
    },
  });

  const handleOpenChange = (next: boolean) => {
    if (mutation.isPending) return;
    if (!next) setAgreed(false);
    onOpenChange(next);
  };

  const handleWithdraw = () => {
    if (!agreed || mutation.isPending) return;
    if (queryClient.isMutating({ mutationKey: WITHDRAW_MUTATION_KEY }) > 0) return;
    mutation.mutate(undefined, {
      onSuccess: () => {
        setAgreed(false);
        onWithdrawn();
      },
      onError: () => {
        // 탈퇴 실패(M-01f) 시 모달과 동의 상태를 유지하고 토스트를 표시
        toast(MYPAGE_COPY.toast.retryLater, { type: 'danger' });
      },
    });
  };

  const rows = [
    [MYPAGE_COPY.withdraw.rows.combos, formatCount(combosCount)],
    [MYPAGE_COPY.withdraw.rows.wishes, formatCount(wishesCount)],
    [MYPAGE_COPY.withdraw.rows.posts, MYPAGE_COPY.withdraw.allLabel],
    [MYPAGE_COPY.withdraw.rows.taste, MYPAGE_COPY.withdraw.allLabel],
  ] as const;

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={MYPAGE_COPY.withdraw.title}
      description={MYPAGE_COPY.withdraw.description}
      cancelLabel={MYPAGE_COPY.withdraw.cancelLabel}
      confirmLabel={MYPAGE_COPY.withdraw.confirmLabel}
      danger
      pending={mutation.isPending}
      confirmDisabled={!agreed}
      onConfirm={handleWithdraw}
      onAfterClose={onAfterClose}
    >
      <S.WithdrawSummaryBox>
        {rows.map(([term, value]) => (
          <S.Row key={term} $between>
            <S.WithdrawTerm>{term}</S.WithdrawTerm>
            <S.WithdrawValue>{value}</S.WithdrawValue>
          </S.Row>
        ))}
      </S.WithdrawSummaryBox>
      <S.AgreeRow>
        <Checkbox
          id="mypage-withdraw-agree"
          aria-label={MYPAGE_COPY.withdraw.agreeLabel}
          checked={agreed}
          disabled={mutation.isPending}
          onChange={setAgreed}
        />
        <S.AgreeLabel htmlFor="mypage-withdraw-agree">
          {MYPAGE_COPY.withdraw.agreeLabel}
        </S.AgreeLabel>
      </S.AgreeRow>
    </Modal>
  );
}
