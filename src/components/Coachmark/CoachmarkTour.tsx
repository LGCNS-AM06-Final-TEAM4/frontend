import * as Dialog from '@radix-ui/react-dialog';
import { useLayoutEffect, useState, type RefObject } from 'react';
import Button from '@/components/Button';
import TextButton from '@/components/TextButton';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import * as S from './CoachmarkTour.styles';

export interface CoachmarkStep {
  target: RefObject<HTMLElement | null>;
  lead: string;
  keyword: string;
  placement?: 'above' | 'below';
  align?: 'start' | 'center' | 'end';
}

interface CoachmarkTourProps {
  open: boolean;
  steps: CoachmarkStep[];
  onClose: () => void;
  finishLabel?: string;
}

export default function CoachmarkTour({
  open,
  steps,
  onClose,
  finishLabel = '시작하기',
}: CoachmarkTourProps) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = steps[index];
  const isLast = index === steps.length - 1;

  const focusReturn = useFocusReturn();

  const handleClose = () => {
    setIndex(0);
    onClose();
  };

  useBackToClose(open, handleClose);

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => setRect(step?.target.current?.getBoundingClientRect() ?? null);
    step?.target.current?.scrollIntoView({ block: 'center' });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step]);

  if (!step) return null;

  const handleNext = () => (isLast ? handleClose() : setIndex(index + 1));

  const placement = step.placement ?? 'above';
  const align = step.align ?? 'center';

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && handleClose()}>
      <Dialog.Portal>
        <S.Root
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          aria-describedby={undefined}
        >
          <S.HiddenTitle>{`${step.lead} ${step.keyword}`}</S.HiddenTitle>
          {rect ? (
            <>
              <S.Hole
                style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
              />
              <S.Ring
                style={{
                  top: rect.top - 2,
                  left: rect.left - 2,
                  width: rect.width + 4,
                  height: rect.height + 4,
                }}
              />
              <S.Label
                $placement={placement}
                $align={align}
                style={{
                  left: rect.left + rect.width / 2,
                  ...(placement === 'above'
                    ? { bottom: window.innerHeight - rect.top + 8 }
                    : { top: rect.bottom + 8 }),
                }}
              >
                {placement === 'below' && <S.Pointer $placement={placement} />}
                <S.Text>
                  <S.Lead>{step.lead}</S.Lead>
                  <S.Keyword>{step.keyword}</S.Keyword>
                </S.Text>
                {placement === 'above' && <S.Pointer $placement={placement} />}
              </S.Label>
            </>
          ) : (
            <S.Dim />
          )}
          <S.Nav>
            <S.Step>
              {index + 1}/{steps.length}
            </S.Step>
            <S.Actions>
              {!isLast && (
                <TextButton tone="onDark" onClick={handleClose}>
                  건너뛰기
                </TextButton>
              )}
              <S.NextButton>
                <Button size="M" fullWidth onClick={handleNext}>
                  {isLast ? finishLabel : '다음'}
                </Button>
              </S.NextButton>
            </S.Actions>
          </S.Nav>
        </S.Root>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
