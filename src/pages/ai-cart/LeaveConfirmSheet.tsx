import CenterSheet from '@/components/CenterSheet';

export type LeaveStage = 'listening' | 'thinking';

const COPY: Record<LeaveStage, { description: string; stay: string }> = {
  listening: {
    description: '지금 나가면 말한 내용이 사라져요\n조금만 더 이야기해 주실래요?',
    stay: '계속할게요',
  },
  thinking: {
    description: '지금 나가면 정리하던 내용이 사라져요\n조금만 더 기다려 주실래요?',
    stay: '기다릴게요',
  },
};

interface LeaveConfirmSheetProps {
  open: boolean;
  stage: LeaveStage;
  onStay: () => void;
  onLeave: () => void;
}

export default function LeaveConfirmSheet({
  open,
  stage,
  onStay,
  onLeave,
}: LeaveConfirmSheetProps) {
  const { description, stay } = COPY[stage];

  return (
    <CenterSheet
      open={open}
      onOpenChange={(next) => !next && onStay()}
      closeOnBack={false}
      pose="surprised"
      title="벌써 가시는 거예요?"
      description={description}
      secondaryAction={{ label: '그래도 나갈래요', onClick: onLeave }}
      primaryAction={{ label: stay, onClick: onStay }}
    />
  );
}
