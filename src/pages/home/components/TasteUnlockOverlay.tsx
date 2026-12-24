import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, type RefObject } from 'react';
import sparkleLime from '@/assets/images/home/sparkle-lime.svg';
import Button from '@/components/Button';
import Coachmark from '@/components/Coachmark';
import MoleSticker from '@/components/MoleSticker';
import TextButton from '@/components/TextButton';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import { useMeasuredRects } from '../hooks/useMeasuredRects';
import { SpotlightMask } from './SpotlightMask';
import * as MaskS from './SpotlightMask.styles';
import * as S from './TasteUnlockOverlay.styles';

interface TasteUnlockedModalProps {
  open: boolean;
  onGoToTaste: () => void;
  onLater: () => void;
  onAfterClose?: () => void;
}

export function TasteUnlockedModal({
  open,
  onGoToTaste,
  onLater,
  onAfterClose,
}: TasteUnlockedModalProps) {
  useBackToClose(open, onLater, onAfterClose);
  const focusReturn = useFocusReturn();

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onLater()}>
      <Dialog.Portal>
        <S.FullscreenContent {...focusReturn} onPointerDownOutside={keepOpenOnToast}>
          <S.CelebrationCenter>
            <S.MoleStage>
              <MoleSticker pose="excited" width="12.5rem" />
              <S.Sparkle
                src={sparkleLime}
                alt=""
                aria-hidden
                $top="1.25rem"
                $left="0.5rem"
                $size="1.25rem"
              />
              <S.Sparkle
                src={sparkleLime}
                alt=""
                aria-hidden
                $top="-0.5rem"
                $right="0.5rem"
                $size="1.625rem"
              />
              <S.Sparkle
                src={sparkleLime}
                alt=""
                aria-hidden
                $top="9.25rem"
                $right="0.25rem"
                $size="0.875rem"
              />
              <S.Sparkle
                src={sparkleLime}
                alt=""
                aria-hidden
                $top="10.5rem"
                $left="0.25rem"
                $size="0.75rem"
              />
            </S.MoleStage>

            <S.MessageBlock>
              <S.Title>내 취향이 열렸어요!</S.Title>
              <S.Description>
                {'이제 내 취향 탭에서\n맞춤 상품 추천을 스와이프로 볼 수 있어요'}
              </S.Description>
            </S.MessageBlock>
          </S.CelebrationCenter>

          <S.FooterActions>
            <Button variant="primary" size="L" fullWidth onClick={onGoToTaste}>
              내 취향 보러 가기
            </Button>
            <TextButton tone="onDark" onClick={onLater}>
              나중에 볼게요
            </TextButton>
          </S.FooterActions>
        </S.FullscreenContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface TasteCoachmarkOverlayProps {
  open: boolean;
  targetRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function TasteCoachmarkOverlay({ open, targetRef, onClose }: TasteCoachmarkOverlayProps) {
  const focusReturn = useFocusReturn();
  useBackToClose(open, onClose);

  const measureRect = useCallback(
    () => targetRef.current?.getBoundingClientRect() ?? null,
    [targetRef],
  );
  const rect = useMeasuredRects<DOMRect | null>(open, measureRect, null);
  const holes = rect ? [{ id: 'taste-tab', rect }] : [];

  const anchorStyle = rect
    ? { top: rect.bottom + 14, right: Math.max(16, window.innerWidth - rect.right - 2) }
    : { top: '8.5rem', right: '1.5rem' };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <MaskS.OverlayRoot
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          aria-describedby={undefined}
        >
          <MaskS.HiddenTitle>내 취향 탭이 생겼어요</MaskS.HiddenTitle>
          <SpotlightMask holes={holes} />

          <S.BubbleAnchor style={anchorStyle}>
            <Coachmark
              role="region"
              caret={Boolean(rect)}
              title="내 취향 탭이 생겼어요"
              body={
                '카테고리 구분 없이 전체에서\n나에게 맞는 상품을 골라드려요\n탭을 눌러 언제든 인기순과 바꿀 수 있어요'
              }
              nextLabel="확인"
              onNext={onClose}
            />
          </S.BubbleAnchor>
        </MaskS.OverlayRoot>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
