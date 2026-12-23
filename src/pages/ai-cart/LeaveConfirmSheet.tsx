import CenterSheet from '@/components/CenterSheet';
import type { MolePose } from '@/components/MoleSticker';
import { LEAVE_CONFIRM_COPY, type LeaveStage } from '@/constants/aiCart';

const POSE: Record<LeaveStage, MolePose> = {
  listening: 'surprised',
  thinking: 'surprised',
  answering: 'basket',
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
  const { description, stay } = LEAVE_CONFIRM_COPY[stage];

  return (
    <CenterSheet
      open={open}
      onOpenChange={(next) => !next && onStay()}
      closeOnBack={false}
      pose={POSE[stage]}
      title="벌써 가시는 거예요?"
      description={description}
      secondaryAction={{ label: '그래도 나갈래요', onClick: onLeave }}
      primaryAction={{ label: stay, onClick: onStay }}
    />
  );
}
