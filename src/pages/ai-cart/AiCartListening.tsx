import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useBlocker, useLocation, useNavigate } from 'react-router';
import CloseIcon from '@/assets/icons/close.svg?react';
import MicIcon from '@/assets/icons/mic.svg?react';
import orbListening from '@/assets/images/orb/orb-listening.svg';
import orbThinking from '@/assets/images/orb/orb-thinking.webp';
import Button from '@/components/Button';
import Chip from '@/components/Chip';
import { toast } from '@/components/Toast';
import type { CookMode } from '@/constants/aiCart';
import { ROUTES } from '@/constants/routes';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useMicLevel } from '@/hooks/useMicLevel';
import { getMicPermission } from '@/lib/micPermission';
import { isSpeechRecognitionSupported, useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useToastAbove } from '@/hooks/useToastAbove';
import { extractSituation } from '@/services/aiCartService';
import * as S from './AiCartListening.styles';
import LeaveConfirmSheet from './LeaveConfirmSheet';

type Phase = 'listening' | 'stopped' | 'thinking';

const TITLE: Record<Phase, string> = {
  listening: '듣고 있어요',
  stopped: '녹음을 멈췄어요',
  thinking: '정리하고 있어요',
};

const HINTS = ['몇 명이서', '어떤 자리', '언제', '먹고 싶은 요리'];

const ORB_MAX_SCALE_GAIN = 196 / 112 - 1;
const ORB_MAX_ROTATE = 50;

const INSUFFICIENT_MESSAGE = '어떤 상황인지 조금 더 알려 주세요';
const ERROR_MESSAGE = '문제가 생겼어요. 잠시 후 다시 시도해 주세요';
const UNSUPPORTED_MESSAGE = '이 브라우저는 음성 입력을 지원하지 않아요. 글자로 입력해 주세요';
const PERMISSION_MESSAGE = '마이크 권한이 꺼져 있어요. 글자로 입력해 주세요';
const TAP_TO_START_MESSAGE = '아래 버튼을 눌러 말해 주세요';
const SILENT_ERRORS = ['aborted', 'no-speech'];

export default function AiCartListening() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { cookMode?: CookMode } | null };
  const cookMode = state?.cookMode ?? 'COOK';
  const [phase, setPhase] = useState<Phase>('listening');
  const allowLeaveRef = useRef(false);
  const attemptRef = useRef(0);
  const userStartedRef = useRef(false);
  const pageRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLImageElement>(null);
  const textRef = useRef('');

  const backToText = (message: string) => {
    toast(message);
    allowLeaveRef.current = true;
    navigate(ROUTES.AI_CART, { replace: true });
  };

  const stopWithMessage = (message: string) => {
    if (!textRef.current) {
      backToText(message);
      return;
    }
    setPhase('stopped');
    toast(message);
  };

  const { finalText, interimText, finishing, start, stop } = useSpeechRecognition({
    onEnd: () => setPhase((current) => (current === 'listening' ? 'stopped' : current)),
    onError: (error) => {
      if (error === 'service-not-allowed') {
        stopWithMessage(UNSUPPORTED_MESSAGE);
        return;
      }
      if (error === 'not-allowed') {
        const attempt = attemptRef.current;
        const userStarted = userStartedRef.current;
        void getMicPermission().then((permission) => {
          if (attempt !== attemptRef.current) return;
          if (permission === 'denied') stopWithMessage(PERMISSION_MESSAGE);
          else if (userStarted) stopWithMessage(UNSUPPORTED_MESSAGE);
          else {
            setPhase('stopped');
            toast(TAP_TO_START_MESSAGE);
          }
        });
        return;
      }
      if (error === 'start-failed') setPhase('stopped');
      if (!SILENT_ERRORS.includes(error)) toast(ERROR_MESSAGE, { type: 'danger' });
    },
  });
  const text = finalText.trim();
  textRef.current = text;
  const hasProgress = phase === 'thinking' || !!text || !!interimText;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasProgress &&
      !allowLeaveRef.current &&
      nextLocation.pathname !== currentLocation.pathname &&
      nextLocation.pathname !== ROUTES.AI_CART_CONFIRM,
  );

  const startAttempt = (userStarted: boolean) => {
    attemptRef.current += 1;
    userStartedRef.current = userStarted;
    return start();
  };

  useEffect(() => {
    if (!isSpeechRecognitionSupported()) {
      backToText(UNSUPPORTED_MESSAGE);
      return;
    }
    startAttempt(false);
    return () => {
      attemptRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    if (reduceMotion && orbRef.current) orbRef.current.style.transform = '';
  }, [reduceMotion]);
  useMicLevel(phase === 'listening' && !reduceMotion, (level) => {
    const orb = orbRef.current;
    if (!orb) return;
    orb.style.transform = `scale(${1 + ORB_MAX_SCALE_GAIN * level}) rotate(${ORB_MAX_ROTATE * level}deg)`;
  });
  useToastAbove(pageRef, controlsRef, phase === 'stopped');

  const { mutate: submitSituation } = useMutation({ mutationFn: extractSituation });

  const close = () => navigate(ROUTES.AI_CART, { replace: true });

  const finishSpeaking = () => {
    stop();
    setPhase('stopped');
  };

  const resumeSpeaking = () => {
    if (!startAttempt(true)) return;
    setPhase('listening');
  };

  const submit = () => {
    attemptRef.current += 1;
    setPhase('thinking');
    submitSituation(
      { text, cookMode, inputType: 'VOICE' },
      {
        onSuccess: (result) => {
          if (!result.sufficient) {
            toast(INSUFFICIENT_MESSAGE, { type: 'danger' });
            setPhase('stopped');
            return;
          }
          navigate(ROUTES.AI_CART_CONFIRM, { replace: true, state: { situation: result } });
        },
        onError: () => {
          toast(ERROR_MESSAGE, { type: 'danger' });
          setPhase('stopped');
        },
      },
    );
  };

  return (
    <S.Page ref={pageRef} $tinted={phase !== 'thinking'}>
      <S.Status>
        <S.MoleBox>
          <S.Mole pose="detective" width="2.8877rem" />
        </S.MoleBox>
        <S.StatusTitle aria-live="polite">{TITLE[phase]}</S.StatusTitle>
        <S.CloseButton size="M" aria-label="닫기" onClick={close}>
          <CloseIcon />
        </S.CloseButton>
      </S.Status>

      <S.Content $centered={phase === 'thinking'}>
        <S.Transcript $muted={phase === 'thinking'}>
          {text}
          {(phase === 'listening' || finishing) && interimText && (
            <S.Interim>
              {text && ' '}
              {interimText}
            </S.Interim>
          )}
        </S.Transcript>
        {phase === 'thinking' ? (
          <S.ThinkingOrb src={orbThinking} alt="" />
        ) : (
          <S.Hint>
            <S.HintLabel>이렇게 말하면 더 잘 찾아요</S.HintLabel>
            <S.HintChips>
              {HINTS.map((hint) => (
                <li key={hint}>
                  <Chip size="S" tabIndex={-1}>
                    {hint}
                  </Chip>
                </li>
              ))}
            </S.HintChips>
          </S.Hint>
        )}
      </S.Content>

      <S.Controls ref={controlsRef}>
        {phase === 'listening' && (
          <S.VoiceAction type="button" $withOrb onClick={finishSpeaking}>
            <S.OrbStack>
              <S.ListeningOrb ref={orbRef} src={orbListening} alt="" />
              <S.VoiceCircle>
                <S.StopSquare />
              </S.VoiceCircle>
            </S.OrbStack>
            <S.VoiceLabel>다 말했어요</S.VoiceLabel>
          </S.VoiceAction>
        )}
        {phase === 'stopped' && (
          <>
            <S.VoiceAction type="button" disabled={finishing} onClick={resumeSpeaking}>
              <S.VoiceCircle>
                <MicIcon />
              </S.VoiceCircle>
              <S.VoiceLabel>이어서 말하기</S.VoiceLabel>
            </S.VoiceAction>
            <Button fullWidth disabled={!text || finishing} onClick={submit}>
              다음
            </Button>
          </>
        )}
        {phase === 'thinking' && <S.ThinkingHint>보통 3초 안에 끝나요</S.ThinkingHint>}
      </S.Controls>

      <LeaveConfirmSheet
        open={blocker.state === 'blocked'}
        stage={phase === 'thinking' ? 'thinking' : 'listening'}
        onStay={() => blocker.reset?.()}
        onLeave={() => blocker.proceed?.()}
      />
    </S.Page>
  );
}
