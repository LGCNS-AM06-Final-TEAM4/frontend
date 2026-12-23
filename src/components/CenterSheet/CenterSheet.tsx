import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';
import Button from '@/components/Button';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './CenterSheet.styles';

interface SheetAction {
  label: string;
  onClick: () => void;
}

interface CenterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  pose?: MolePose;
  pages?: { current: number; total: number };
  primaryAction: SheetAction;
  secondaryAction?: SheetAction;
  actionLayout?: 'row' | 'stack';
  closeOnBack?: boolean;
  children?: ReactNode;
}

export default function CenterSheet({
  open,
  onOpenChange,
  title,
  description,
  pose = 'idle',
  pages,
  primaryAction,
  secondaryAction,
  actionLayout = 'row',
  closeOnBack = true,
  children,
}: CenterSheetProps) {
  useBackToClose(open && closeOnBack, () => onOpenChange(false));
  const focusReturn = useFocusReturn();

  const primary = (
    <Button size="L" fullWidth={actionLayout === 'stack'} onClick={primaryAction.onClick}>
      {primaryAction.label}
    </Button>
  );
  const secondary = secondaryAction && (
    <Button
      size="L"
      variant="tertiary"
      fullWidth={actionLayout === 'stack'}
      onClick={secondaryAction.onClick}
    >
      {secondaryAction.label}
    </Button>
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <S.Overlay />
        <S.Content
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          {...(!description && { 'aria-describedby': undefined })}
        >
          {pages && (
            <S.PageDots aria-label={`${pages.total}단계 중 ${pages.current}단계`}>
              {Array.from({ length: pages.total }, (_, i) => (
                <S.Dot key={i} $active={i + 1 === pages.current} />
              ))}
            </S.PageDots>
          )}
          <MoleSticker pose={pose} width="6.4375rem" />
          <S.Text>
            <S.Title>{title}</S.Title>
            {description && <S.Description>{description}</S.Description>}
          </S.Text>
          {children}
          <S.Actions $layout={actionLayout}>
            {actionLayout === 'stack' ? (
              <>
                {primary}
                {secondary}
              </>
            ) : (
              <>
                {secondary}
                {primary}
              </>
            )}
          </S.Actions>
        </S.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
