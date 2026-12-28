import type { ReactNode } from 'react';
import { Drawer } from 'vaul';
import CloseIcon from '@/assets/icons/close.svg?react';
import IconButton from '@/components/IconButton';
import Button from '@/components/Button';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './BottomSheet.styles';

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  flush?: boolean;
  children?: ReactNode;
}

export default function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  action,
  flush = false,
  children,
}: BottomSheetProps) {
  useBackToClose(open, () => onOpenChange(false));
  const focusReturn = useFocusReturn();

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} autoFocus>
      <Drawer.Portal>
        <S.Overlay />
        <S.Content
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          {...(!description && { 'aria-describedby': undefined })}
        >
          <S.Header>
            <S.Handle aria-hidden />
            <S.TitleRow>
              <S.Title>{title}</S.Title>
              <Drawer.Close asChild>
                <IconButton aria-label="닫기">
                  <CloseIcon />
                </IconButton>
              </Drawer.Close>
            </S.TitleRow>
          </S.Header>
          <S.Body $flush={flush}>
            {description && <S.Description>{description}</S.Description>}
            {children}
            {action && (
              <Button size="L" fullWidth disabled={action.disabled} onClick={action.onClick}>
                {action.label}
              </Button>
            )}
          </S.Body>
        </S.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
