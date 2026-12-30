import { useEffect, useRef, useState } from 'react';
import { useBlocker, useLocation, useNavigate, useSearchParams } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import defaultAvatar from '@/assets/images/mole/default-avatar.webp';
import orbThinking from '@/assets/images/orb/orb-thinking.webp';
import TopBar from '@/components/TopBar';
import { ROUTES } from '@/constants/routes';
import LeaveConfirmSheet from '@/pages/ai-cart/LeaveConfirmSheet';
import { createSituationCard, type SituationCardRequest } from '@/services/aiCartService';
import { useAuthStore } from '@/stores/useAuthStore';
import AnswerError from './AnswerError';
import * as S from './LoadingAnswer.styles';

interface LoadingAnswerState extends Partial<SituationCardRequest> {
  summary?: string;
}

type Phase = 'loading' | 'failed' | 'repeated';

const STEPS = ['상황 이해하기', '어울리는 상품 고르기', '상황카드 세팅하기'];
const STEP_INTERVAL = 1200;
const MAX_FAILURES = 3;

export default function LoadingAnswer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { state } = useLocation() as { state: LoadingAnswerState | null };
  const nickname = useAuthStore((store) => store.nickname);
  const profileImageUrl = useAuthStore((store) => store.profileImageUrl);
  const text = state?.text?.trim() ?? '';
  const conditions = state?.conditions ?? [];
  const mockError = import.meta.env.DEV && searchParams.get('mock') === 'error';

  const [phase, setPhase] = useState<Phase>('loading');
  const [attempt, setAttempt] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const failuresRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const allowLeaveRef = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !!text &&
      phase === 'loading' &&
      !allowLeaveRef.current &&
      nextLocation.pathname !== currentLocation.pathname,
  );

  useEffect(() => {
    if (!text) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setPhase('loading');
    setStepIndex(0);
    const stepTimer = window.setInterval(
      () => setStepIndex((index) => Math.min(index + 1, STEPS.length - 1)),
      STEP_INTERVAL,
    );

    createSituationCard(
      {
        text,
        conditions,
        requestId: state?.requestId,
        situation: state?.situation,
        people: state?.people,
        saveAsDefault: state?.saveAsDefault,
      },
      { signal: controller.signal, mockError },
    )
      .then(({ requestId }) => {
        allowLeaveRef.current = true;
        navigate(ROUTES.AI_CART_EVENTS, { replace: true, state: { text, conditions, requestId } });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        failuresRef.current += 1;
        setPhase(failuresRef.current >= MAX_FAILURES ? 'repeated' : 'failed');
      })
      .finally(() => window.clearInterval(stepTimer));

    return () => {
      window.clearInterval(stepTimer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const leave = () => {
    controllerRef.current?.abort();
    allowLeaveRef.current = true;
    blocker.proceed?.();
  };

  const goTo = (path: string) => navigate(path, { replace: true });

  return (
    <S.Page>
      <TopBar transparent hideOnScroll={false} />
      {!text ? (
        <AnswerError kind="missing" onAction={() => goTo(ROUTES.AI_CART_LISTENING)} />
      ) : phase === 'failed' ? (
        <AnswerError
          kind="failed"
          input={text}
          onAction={() => setAttempt((value) => value + 1)}
          onRewrite={() => goTo(ROUTES.AI_CART)}
        />
      ) : phase === 'repeated' ? (
        <AnswerError kind="repeated" onAction={() => goTo(ROUTES.AI_CART)} />
      ) : (
        <>
          <S.MyRequest>
            <S.Bubble>
              <S.BubbleText>{state?.summary ?? text}</S.BubbleText>
              <S.Avatar
                src={profileImageUrl ?? defaultAvatar}
                alt=""
                onError={({ currentTarget }) => {
                  if (!currentTarget.src.endsWith(defaultAvatar)) currentTarget.src = defaultAvatar;
                }}
              />
            </S.Bubble>
          </S.MyRequest>
          <S.Content aria-busy>
            <S.Orb src={orbThinking} alt="" />
            <S.TextFrame>
              <S.Title>상황 카드를 만들고 있어요</S.Title>
              <S.Description>
                {nickname ? `${nickname}님` : '요리사님'} 취향에 맞춰 고르는 중이에요
              </S.Description>
            </S.TextFrame>
            <S.Steps aria-label="진행 단계">
              {STEPS.map((label, index) => {
                const stepState =
                  index < stepIndex ? 'done' : index === stepIndex ? 'current' : 'pending';
                return (
                  <S.Step key={label} $state={stepState} aria-current={stepState === 'current'}>
                    <S.StepMark $state={stepState} aria-hidden>
                      {stepState === 'done' && <CheckIcon />}
                    </S.StepMark>
                    {label}
                  </S.Step>
                );
              })}
            </S.Steps>
          </S.Content>
        </>
      )}
      <LeaveConfirmSheet
        open={blocker.state === 'blocked'}
        stage="answering"
        onStay={() => blocker.reset?.()}
        onLeave={leave}
      />
    </S.Page>
  );
}
