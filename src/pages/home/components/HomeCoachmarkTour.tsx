import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, useState, type RefObject } from 'react';
import arrowLeft from '@/assets/images/home/arrow-left.svg';
import arrowRight from '@/assets/images/home/arrow-right.svg';
import arrowUp from '@/assets/images/home/arrow-up.svg';
import touchPoint from '@/assets/images/home/touch-point.svg';
import Button from '@/components/Button';
import TextButton from '@/components/TextButton';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import { useMeasuredRects } from '../hooks/useMeasuredRects';
import { SpotlightMask, type SpotlightHole } from './SpotlightMask';
import * as MaskS from './SpotlightMask.styles';
import * as S from './HomeCoachmarkTour.styles';

const TOTAL_STEPS = 3;

interface SpotlightTarget extends SpotlightHole {
  lead: string;
  keyword: string;
  placement: 'above' | 'below';
  align: 'start' | 'center' | 'end';
  lineHeight: string;
}

interface HomeCoachmarkTourProps {
  open: boolean;
  wishButtonRef: RefObject<HTMLButtonElement | null>;
  undoButtonRef: RefObject<HTMLButtonElement | null>;
  dislikeButtonRef: RefObject<HTMLButtonElement | null>;
  tasteTabRef: RefObject<HTMLButtonElement | null>;
  onFinish: () => void;
  onAfterClose?: () => void;
}

export default function HomeCoachmarkTour({
  open,
  wishButtonRef,
  undoButtonRef,
  dislikeButtonRef,
  tasteTabRef,
  onFinish,
  onAfterClose,
}: HomeCoachmarkTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [prevOpen, setPrevOpen] = useState(open);
  const focusReturn = useFocusReturn();

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setStepIndex(0);
  }

  const handleClose = () => {
    setStepIndex(0);
    onFinish();
  };

  useBackToClose(open, handleClose, onAfterClose);

  const measureTargets = useCallback((): SpotlightTarget[] => {
    if (stepIndex === 0) return [];

    if (stepIndex === 1) {
      const next: SpotlightTarget[] = [];
      const wishRect = wishButtonRef.current?.getBoundingClientRect();
      const undoRect = undoButtonRef.current?.getBoundingClientRect();
      const dislikeRect = dislikeButtonRef.current?.getBoundingClientRect();

      if (wishRect) {
        next.push({
          id: 'wish',
          rect: wishRect,
          lead: '마음에 들면',
          keyword: '찜하기',
          placement: 'below',
          align: 'end',
          lineHeight: '1.125rem',
        });
      }
      if (undoRect) {
        next.push({
          id: 'undo',
          rect: undoRect,
          lead: '잘못 넘겼다면',
          keyword: '되돌리기',
          placement: 'above',
          align: 'start',
          lineHeight: '4.5rem',
        });
      }
      if (dislikeRect) {
        next.push({
          id: 'dislike',
          rect: dislikeRect,
          lead: '별로라면',
          keyword: '싫어요',
          placement: 'above',
          align: 'start',
          lineHeight: '1.125rem',
        });
      }
      return next;
    }

    const tasteRect = tasteTabRef.current?.getBoundingClientRect();
    return tasteRect
      ? [
          {
            id: 'taste',
            rect: tasteRect,
            lead: '이런 거 더 10개를 모으면',
            keyword: '내 취향이 열려요',
            placement: 'below',
            align: 'end',
            lineHeight: '1.375rem',
          },
        ]
      : [];
  }, [dislikeButtonRef, stepIndex, tasteTabRef, undoButtonRef, wishButtonRef]);

  const targets = useMeasuredRects<SpotlightTarget[]>(open, measureTargets, []);

  const isLast = stepIndex === TOTAL_STEPS - 1;
  const handleNext = () => {
    if (isLast) {
      handleClose();
      return;
    }
    setStepIndex((prev) => prev + 1);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && handleClose()}>
      <Dialog.Portal>
        <MaskS.OverlayRoot
          {...focusReturn}
          onPointerDownOutside={keepOpenOnToast}
          aria-describedby={undefined}
        >
          <MaskS.HiddenTitle>{`홈 사용 안내 ${stepIndex + 1}/${TOTAL_STEPS}`}</MaskS.HiddenTitle>
          <SpotlightMask holes={targets} />

          {stepIndex === 0 && (
            <S.SwipeGuideWrap>
              <S.GuideTitle>카드를 넘겨 취향을 알려주세요</S.GuideTitle>
              <S.GestureStage aria-hidden>
                <S.UpLabel>이유 없이 넘기기</S.UpLabel>
                <S.ArrowUpImg src={arrowUp} alt="" />
                <S.ArrowLeftImg src={arrowLeft} alt="" />
                <S.ArrowRightImg src={arrowRight} alt="" />
                <S.TouchPointImg src={touchPoint} alt="" />
                <S.LeftLabel>별로예요</S.LeftLabel>
                <S.RightLabel>더 보고 싶어요</S.RightLabel>
              </S.GestureStage>
            </S.SwipeGuideWrap>
          )}

          {targets.map(({ id, rect, lead, keyword, placement, align, lineHeight }) => (
            <S.PointerLabel
              key={id}
              $align={align}
              style={{
                left: rect.left + rect.width / 2,
                ...(placement === 'above'
                  ? { bottom: window.innerHeight - rect.top + 8 }
                  : { top: rect.bottom + 8 }),
              }}
            >
              {placement === 'below' && (
                <S.PointerStem $placement={placement} $lineHeight={lineHeight} />
              )}
              <S.PointerText>
                <S.Lead>{lead}</S.Lead>
                <S.Keyword>{keyword}</S.Keyword>
              </S.PointerText>
              {placement === 'above' && (
                <S.PointerStem $placement={placement} $lineHeight={lineHeight} />
              )}
            </S.PointerLabel>
          ))}

          <S.Nav>
            <S.StepText>
              {stepIndex + 1}/{TOTAL_STEPS}
            </S.StepText>
            <S.NavActions>
              {!isLast && (
                <TextButton tone="onDark" onClick={handleClose}>
                  건너뛰기
                </TextButton>
              )}
              <S.NextButtonWrap>
                <Button size="M" fullWidth onClick={handleNext}>
                  {isLast ? '시작하기' : '다음'}
                </Button>
              </S.NextButtonWrap>
            </S.NavActions>
          </S.Nav>
        </MaskS.OverlayRoot>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
