import * as Dialog from '@radix-ui/react-dialog';
import { useId, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { useTheme } from 'styled-components';
import arrowLeft from '@/assets/images/home/arrow-left.svg';
import arrowRight from '@/assets/images/home/arrow-right.svg';
import arrowUp from '@/assets/images/home/arrow-up.svg';
import sparkleLime from '@/assets/images/home/sparkle-lime.svg';
import touchPoint from '@/assets/images/home/touch-point.svg';
import Button from '@/components/Button';
import Coachmark from '@/components/Coachmark';
import * as TourS from '@/components/Coachmark/CoachmarkTour.styles';
import MoleSticker from '@/components/MoleSticker';
import TextButton from '@/components/TextButton';
import { keepOpenOnToast } from '@/components/Toast';
import { useBackToClose } from '@/hooks/useBackToClose';
import { useFocusReturn } from '@/hooks/useFocusReturn';
import { TASTE_UNLOCK_COUNT } from '@/stores/useSwipeStore';
import * as S from '../Home.styles';

export type HomeOverlayKind = 'none' | 'onboarding' | 'tasteUnlocked' | 'tasteCoachmark';
export type HomeTargetKey = 'wish' | 'undo' | 'dislike' | 'taste';
export type OverlayAction =
  'goToTaste' | 'later' | 'finishOnboarding' | 'skipOnboarding' | 'closeTaste';
type StepDef = [HomeTargetKey, string, string, 'above' | 'below', 'start' | 'end', string];

const p = (
  top: string,
  x: string,
  right?: 0 | 1,
  width?: string,
  height?: string,
): CSSProperties => ({
  top,
  [right ? 'right' : 'left']: x,
  width,
  height,
  transform: x === '50%' ? 'translateX(-50%)' : undefined,
});

const GUIDE: Array<[0 | 1, string, CSSProperties]> = [
  [0, arrowUp, p('2.35rem', '50%', 0, '0.875rem', '5rem')],
  [0, arrowLeft, p('8.125rem', 'calc(50% + 2.125rem)', 1, '6.125rem', '0.75rem')],
  [0, arrowRight, p('8.125rem', 'calc(50% + 2.125rem)', 0, '6.125rem', '0.75rem')],
  [0, touchPoint, p('9.75rem', '50%', 0, '3rem', '3rem')],
  [1, '이유 없이 넘기기', p('0.375rem', '50%')],
  [1, '별로예요', p('9.25rem', '0.5rem')],
  [1, '더 보고 싶어요', p('9.25rem', '0.25rem', 1)],
];
const SPARKLES = [
  p('1.25rem', '0.5rem', 0, '1.25rem', '1.25rem'),
  p('-0.5rem', '0.5rem', 1, '1.625rem', '1.625rem'),
  p('9.25rem', '0.25rem', 1, '0.875rem', '0.875rem'),
  p('10.5rem', '0.25rem', 0, '0.75rem', '0.75rem'),
];
const STEP_DEFS: Record<number, StepDef[]> = {
  1: [
    ['wish', '마음에 들면', '찜하기', 'below', 'end', '1.125rem'],
    ['undo', '잘못 넘겼다면', '되돌리기', 'above', 'start', '4.5rem'],
    ['dislike', '별로라면', '싫어요', 'above', 'start', '1.125rem'],
  ],
  2: [
    [
      'taste',
      `이런 거 더 ${TASTE_UNLOCK_COUNT}개를 모으면`,
      '내 취향이 열려요',
      'below',
      'end',
      '1.375rem',
    ],
  ],
};
const TASTE_BODY =
  '카테고리 구분 없이 전체에서\n나에게 맞는 상품을 골라드려요\n탭을 눌러 언제든 인기순과 바꿀 수 있어요';

export default function HomeOverlays({
  overlay,
  elRefs,
  onAction,
  onAfterClose,
}: {
  overlay: HomeOverlayKind;
  elRefs: RefObject<Partial<Record<HomeTargetKey, HTMLButtonElement | null>>>;
  onAction: (action: OverlayAction) => void;
  onAfterClose: () => void;
}) {
  const { colors } = useTheme();
  const maskId = useId();
  const focusReturn = useFocusReturn();
  const [step, setStep] = useState(0);
  const [prev, setPrev] = useState(overlay);
  const [rects, setRects] = useState<Partial<Record<HomeTargetKey, DOMRect>>>({});

  if (overlay !== prev) {
    setPrev(overlay);
    if (overlay === 'onboarding') setStep(0);
  }

  const isOnb = overlay === 'onboarding';
  const closeOnb = (skipped = false) => {
    setStep(0);
    onAction(skipped ? 'skipOnboarding' : 'finishOnboarding');
  };
  const onDismiss = () =>
    overlay === 'tasteUnlocked'
      ? onAction('later')
      : isOnb
        ? closeOnb(true)
        : onAction('closeTaste');

  useBackToClose(overlay !== 'none', onDismiss, onAfterClose);

  useLayoutEffect(() => {
    if (!isOnb && overlay !== 'tasteCoachmark') return;
    const keys: HomeTargetKey[] = isOnb ? (STEP_DEFS[step] ?? []).map((d) => d[0]) : ['taste'];
    const update = () =>
      setRects(
        Object.fromEntries(
          keys.flatMap((k) => {
            const r = elRefs.current[k]?.getBoundingClientRect();
            return r ? [[k, r]] : [];
          }),
        ),
      );
    update();
    addEventListener('resize', update);
    addEventListener('scroll', update, true);
    return () => {
      removeEventListener('resize', update);
      removeEventListener('scroll', update, true);
    };
  }, [elRefs, isOnb, overlay, step]);

  const defs = isOnb ? (STEP_DEFS[step] ?? []) : [];
  const holes = Object.entries(rects).filter((e): e is [HomeTargetKey, DOMRect] => Boolean(e[1]));
  const tr = rects.taste ?? null;
  const anchor: CSSProperties = {
    position: 'fixed',
    zIndex: 1,
    top: tr ? tr.bottom + 14 : '8.5rem',
    right: tr ? Math.max(16, innerWidth - tr.right - 2) : '1.5rem',
  };
  const dlg = { ...focusReturn, onPointerDownOutside: keepOpenOnToast };

  return (
    <Dialog.Root open={overlay !== 'none'} onOpenChange={(next) => !next && onDismiss()}>
      <Dialog.Portal>
        {overlay === 'tasteUnlocked' ? (
          <S.FullscreenContent {...dlg}>
            <div className="center">
              <div className="stage">
                <MoleSticker pose="excited" width="12.5rem" />
                {SPARKLES.map((st, i) => (
                  <img key={i} src={sparkleLime} alt="" aria-hidden style={st} />
                ))}
              </div>
              <Dialog.Title>내 취향이 열렸어요!</Dialog.Title>
              <Dialog.Description>
                {'이제 내 취향 탭에서\n맞춤 상품 추천을 스와이프로 볼 수 있어요'}
              </Dialog.Description>
            </div>
            <div className="footer">
              <Button variant="primary" size="L" fullWidth onClick={() => onAction('goToTaste')}>
                내 취향 보러 가기
              </Button>
              <TextButton tone="onDark" onClick={() => onAction('later')}>
                나중에 볼게요
              </TextButton>
            </div>
          </S.FullscreenContent>
        ) : (
          <TourS.Root {...dlg} aria-describedby={undefined}>
            <TourS.HiddenTitle>
              {isOnb ? `홈 사용 안내 ${step + 1}/3` : '내 취향 탭이 생겼어요'}
            </TourS.HiddenTitle>
            <svg
              width="100%"
              height="100%"
              style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}
              aria-hidden
            >
              <defs>
                <mask id={maskId}>
                  <rect width="100%" height="100%" fill="white" />
                  {holes.map(([id, { left: l, top: t, width: w, height: h }]) => (
                    <rect
                      key={id}
                      x={l - 2}
                      y={t - 2}
                      width={w + 4}
                      height={h + 4}
                      rx={999}
                      fill="black"
                    />
                  ))}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill={colors.transparency.bk85}
                mask={`url(#${maskId})`}
              />
            </svg>
            {holes.map(([id, { left: l, top: t, width: w, height: h }]) => (
              <TourS.Ring
                key={id}
                style={{ top: t - 4, left: l - 4, width: w + 8, height: h + 8 }}
              />
            ))}
            {isOnb && step === 0 && (
              <S.SwipeGuideWrap>
                <p>카드를 넘겨 취향을 알려주세요</p>
                <div aria-hidden>
                  {GUIDE.map(([isText, val, st], i) =>
                    isText ? (
                      <span key={i} style={st}>
                        {val}
                      </span>
                    ) : (
                      <img key={i} src={val} alt="" style={st} />
                    ),
                  )}
                </div>
              </S.SwipeGuideWrap>
            )}
            {defs.map(([id, lead, kw, pl, align, lh]) => {
              const r = rects[id];
              if (!r) return null;
              const st: CSSProperties = {
                pointerEvents: 'none',
                left: r.left + r.width / 2,
                ...(pl === 'above' ? { bottom: innerHeight - r.top + 8 } : { top: r.bottom + 8 }),
              };
              return (
                <TourS.Label key={id} $placement={pl} $align={align} style={st}>
                  {pl === 'below' && <S.PointerStem $placement={pl} $lh={lh} />}
                  <TourS.Text>
                    <TourS.Lead>{lead}</TourS.Lead>
                    <TourS.Keyword>{kw}</TourS.Keyword>
                  </TourS.Text>
                  {pl === 'above' && <S.PointerStem $placement={pl} $lh={lh} />}
                </TourS.Label>
              );
            })}
            {isOnb ? (
              <TourS.Nav>
                <TourS.Step>{step + 1}/3</TourS.Step>
                <TourS.Actions>
                  {step < 2 && (
                    <TextButton tone="onDark" onClick={() => closeOnb(true)}>
                      건너뛰기
                    </TextButton>
                  )}
                  <TourS.NextButton>
                    <Button
                      size="M"
                      fullWidth
                      onClick={() => (step === 2 ? closeOnb(false) : setStep((v) => v + 1))}
                    >
                      {step === 2 ? '시작하기' : '다음'}
                    </Button>
                  </TourS.NextButton>
                </TourS.Actions>
              </TourS.Nav>
            ) : (
              <div style={anchor}>
                <Coachmark
                  role="region"
                  caret={Boolean(tr)}
                  title="내 취향 탭이 생겼어요"
                  body={TASTE_BODY}
                  nextLabel="확인"
                  onNext={() => onAction('closeTaste')}
                />
              </div>
            )}
          </TourS.Root>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
