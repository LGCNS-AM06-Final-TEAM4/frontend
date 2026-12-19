import * as Dialog from '@radix-ui/react-dialog';
import Button from '@/components/Button';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './Modal.styles';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export default function Modal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel,
  danger = false,
  onConfirm,
}: ModalProps) {
  useBackToClose(open, () => onOpenChange(false));
  const focusReturn = useFocusReturn();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <S.Overlay />
        <S.Content
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          {...(!description && { 'aria-describedby': undefined })}
        >
          <S.Title>{title}</S.Title>
          {description && <S.Description>{description}</S.Description>}
          <S.Buttons>
            {cancelLabel && (
              <Dialog.Close asChild>
                <Button variant="tertiary" size="M">
                  {cancelLabel}
                </Button>
              </Dialog.Close>
            )}
            <Button variant={danger ? 'danger' : 'primary'} size="M" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </S.Buttons>
        </S.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
