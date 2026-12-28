import * as Dialog from '@radix-ui/react-dialog';
import Button from '@/components/Button';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './Modal.styles';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  pose?: MolePose;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onAfterClose?: () => void;
}

export default function Modal({
  open,
  onOpenChange,
  title,
  description,
  pose,
  confirmLabel = '확인',
  cancelLabel,
  danger = false,
  pending = false,
  onConfirm,
  onAfterClose,
}: ModalProps) {
  // 처리 중에는 바깥 클릭, ESC, 뒤로가기로도 닫지 않음
  const handleOpenChange = (next: boolean) => !pending && onOpenChange(next);
  useBackToClose(open, () => handleOpenChange(false), onAfterClose);
  const focusReturn = useFocusReturn();

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <S.Overlay />
        <S.Content
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          {...(!description && { 'aria-describedby': undefined })}
        >
          {pose && (
            <>
              <MoleSticker pose={pose} width="5.25rem" aspectRatio="7 / 6" />
              <S.IllustrationSpacer aria-hidden />
            </>
          )}
          <S.Title>{title}</S.Title>
          {description && <S.Description>{description}</S.Description>}
          <S.Buttons>
            {cancelLabel && (
              <Dialog.Close asChild>
                <Button variant="tertiary" size="M" disabled={pending}>
                  {cancelLabel}
                </Button>
              </Dialog.Close>
            )}
            <Button
              variant={danger ? 'danger' : 'primary'}
              size="M"
              disabled={pending}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </S.Buttons>
        </S.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
