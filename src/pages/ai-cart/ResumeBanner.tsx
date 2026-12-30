import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import CloseIcon from '@/assets/icons/close.svg?react';
import Button from '@/components/Button';
import { RESUME_COMBO_COPY } from '@/constants/aiCart';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib';
import { getDraftCombos } from '@/services/comboService';
import * as S from './ResumeBanner.styles';

export default function ResumeBanner() {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const { data: drafts } = useQuery({
    queryKey: queryKeys.myCombos.drafts(),
    queryFn: () => getDraftCombos({ size: 1 }),
  });
  const latest = drafts?.[0];

  if (dismissed || !latest) return null;

  return (
    <S.Banner aria-labelledby="resume-title">
      <S.Text>
        <S.Title id="resume-title">{RESUME_COMBO_COPY.title}</S.Title>
        <S.Name>{latest.title}</S.Name>
      </S.Text>
      <Button
        variant="secondary"
        size="S"
        onClick={() => navigate(generatePath(ROUTES.AI_CART_COMBO, { comboId: latest.id }))}
      >
        {RESUME_COMBO_COPY.resume}
      </Button>
      <S.Close size="M" aria-label={RESUME_COMBO_COPY.close} onClick={() => setDismissed(true)}>
        <CloseIcon />
      </S.Close>
    </S.Banner>
  );
}
