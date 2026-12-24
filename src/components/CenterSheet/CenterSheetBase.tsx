import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './CenterSheet.styles';

interface CenterSheetBaseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  closeOnBack?: boolean;
  describedBy?: boolean;
  className?: string;
  children: ReactNode;
}

export default function CenterSheetBase({
  open,
  onOpenChange,
  closeOnBack = true,
  describedBy = true,
  className,
  children,
}: CenterSheetBaseProps) {
  useBackToClose(open && closeOnBack, () => onOpenChange(false));
  const focusReturn = useFocusReturn();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <S.Overlay />
        <S.Content
          {...focusReturn}
          className={className}
          onPointerDownOutside={keepOpenOnToast}
          {...(!describedBy && { 'aria-describedby': undefined })}
        >
          {children}
        </S.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
