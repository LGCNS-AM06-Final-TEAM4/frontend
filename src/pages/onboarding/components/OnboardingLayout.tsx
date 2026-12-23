import { useEffect, useRef, type ReactNode } from 'react';
import BackIcon from '@/assets/icons/back.svg?react';
import decoToneCircle from '@/assets/onboarding/deco-tone-circle.svg';
import Button from '@/components/Button';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import { useToastStore } from '@/stores/useToastStore';
import * as S from './OnboardingLayout.styles';

const DEFAULT_TOTAL_STEPS = 5;

interface OnboardingLayoutProps {
  step: number;
  totalSteps?: number;
  mode?: 'onboarding' | 'edit';
  title: string;
  subtitle: string;
  molePose: MolePose;
  moleAspectRatio?: string;
  onBack?: () => void;
  ctaLabel?: string;
  ctaDisabled?: boolean;
  onCtaClick: () => void;
  children: ReactNode;
}

export default function OnboardingLayout({
  step,
  totalSteps = DEFAULT_TOTAL_STEPS,
  mode = 'onboarding',
  title,
  subtitle,
  molePose,
  moleAspectRatio,
  onBack,
  ctaLabel,
  ctaDisabled = false,
  onCtaClick,
  children,
}: OnboardingLayoutProps) {
  const footerRef = useRef<HTMLElement>(null);
  const setToastInset = useToastStore((s) => s.setBottomInset);
  const isEditMode = mode === 'edit';
  const resolvedCtaLabel = ctaLabel ?? (isEditMode ? '수정 완료' : '다음');
  const progressPercent = Math.min(100, Math.max(0, (step / totalSteps) * 100));

  // Design v 2.3: O-01 Content padding-bottom 120px, O-02~O-04 132px
  const contentBottomPadding = step === 1 ? '7.5rem' : '8.25rem';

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

  return (
    <S.Page>
      <S.DecoCircle src={decoToneCircle} alt="" aria-hidden />

      <S.Header>
        {onBack ? (
          <S.BackButton
            type="button"
            aria-label={isEditMode ? '수정 취소하고 돌아가기' : '이전 단계로 이동'}
            onClick={onBack}
          >
            <BackIcon />
          </S.BackButton>
        ) : (
          <S.BackSpacer aria-hidden />
        )}
        {!isEditMode && (
          <S.StepCounter aria-label={`${totalSteps}단계 중 ${step}단계`}>
            {step}/{totalSteps}
          </S.StepCounter>
        )}
      </S.Header>

      {!isEditMode && (
        <S.ProgressWrapper>
          <S.ProgressTrack
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-label="온보딩 진행률"
          >
            <S.ProgressFill $percent={progressPercent} />
          </S.ProgressTrack>
        </S.ProgressWrapper>
      )}

      <S.Content $bottomPadding={contentBottomPadding}>
        <S.TitleRow>
          <S.Title>{title}</S.Title>
          <S.MoleWrapper>
            <MoleSticker pose={molePose} width="6rem" aspectRatio={moleAspectRatio} />
          </S.MoleWrapper>
        </S.TitleRow>
        <S.Subtitle>{subtitle}</S.Subtitle>
        {children}
      </S.Content>

      <S.Footer ref={footerRef}>
        <Button fullWidth disabled={ctaDisabled} onClick={onCtaClick}>
          {resolvedCtaLabel}
        </Button>
      </S.Footer>
    </S.Page>
  );
}
