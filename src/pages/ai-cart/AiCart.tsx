import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import ArrowUpIcon from '@/assets/icons/arrow-up.svg?react';
import MicIcon from '@/assets/icons/mic.svg?react';
import Card from '@/components/Card';
import Modal from '@/components/Modal';
import { toast } from '@/components/Toast';
import { COOK_MODES, SITUATION_EXAMPLES, type CookMode } from '@/constants/aiCart';
import { ROUTES } from '@/constants/routes';
import { isSpeechRecognitionSupported } from '@/hooks/useSpeechRecognition';
import { useToastAbove } from '@/hooks/useToastAbove';
import { getMicPermission, requestMicPermission } from '@/lib/micPermission';
import { queryKeys } from '@/lib';
import { extractSituation, getPopularCombos } from '@/services/aiCartService';
import { useAuthStore } from '@/stores/useAuthStore';
import * as S from './AiCart.styles';
import PopularCarousel from './PopularCarousel';
import ResumeBanner from './ResumeBanner';

const INSUFFICIENT_MESSAGE = '어떤 상황인지 조금 더 알려 주세요';
const ERROR_MESSAGE = '문제가 생겼어요. 잠시 후 다시 시도해 주세요';
const UNSUPPORTED_MESSAGE = '이 브라우저는 음성 입력을 지원하지 않아요. 글자로 입력해 주세요';
const SETTINGS_GUIDE_MESSAGE = '브라우저 설정에서 마이크를 허용해 주세요';

type MicModal = 'request' | 'denied';

export default function AiCart() {
  const navigate = useNavigate();
  const { data: popularCombos } = useQuery({
    queryKey: queryKeys.aiCart.popular(),
    queryFn: getPopularCombos,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const inputAreaRef = useRef<HTMLFormElement>(null);
  const inputBarRef = useRef<HTMLDivElement>(null);
  const [cookMode, setCookMode] = useState<CookMode>('COOK');
  const [text, setText] = useState('');
  const hasText = text.trim().length > 0;
  const nickname = useAuthStore((state) => state.nickname);
  const guide = COOK_MODES.find(({ value }) => value === cookMode)?.guide;
  const [micModalOpen, setMicModalOpen] = useState(false);
  const [micModal, setMicModal] = useState<MicModal>('request');
  const micRequestRef = useRef(0);
  const micPendingRef = useRef(false);
  const openMicModal = (kind: MicModal) => {
    setMicModal(kind);
    setMicModalOpen(true);
  };
  const handleMicModalOpenChange = (open: boolean) => {
    if (!open) micRequestRef.current += 1;
    setMicModalOpen(open);
  };

  useEffect(
    () => () => {
      micRequestRef.current += 1;
    },
    [],
  );

  useToastAbove(inputAreaRef, inputBarRef);

  const { mutate: submitSituation, isPending } = useMutation({ mutationFn: extractSituation });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!hasText || isPending) return;
    submitSituation(
      { text, cookMode },
      {
        onSuccess: (result) => {
          if (!result.sufficient) {
            toast(INSUFFICIENT_MESSAGE, { type: 'danger' });
            inputRef.current?.focus();
            return;
          }
          navigate(ROUTES.AI_CART_CONFIRM, { state: { situation: result } });
        },
        onError: () => toast(ERROR_MESSAGE, { type: 'danger' }),
      },
    );
  };

  const goListening = () => navigate(ROUTES.AI_CART_LISTENING, { state: { cookMode } });

  const handleMicClick = async () => {
    if (!isSpeechRecognitionSupported()) {
      toast(UNSUPPORTED_MESSAGE);
      inputRef.current?.focus();
      return;
    }
    const permission = await getMicPermission();
    if (permission === 'granted') goListening();
    else openMicModal(permission === 'denied' ? 'denied' : 'request');
  };

  const requestMic = async () => {
    if (micPendingRef.current) return null;
    micPendingRef.current = true;
    const requestId = ++micRequestRef.current;
    const granted = await requestMicPermission();
    micPendingRef.current = false;
    return requestId === micRequestRef.current ? granted : null;
  };

  const allowMic = async () => {
    const granted = await requestMic();
    if (granted === null) return;
    if (granted) {
      setMicModalOpen(false);
      goListening();
    } else {
      openMicModal('denied');
    }
  };

  const retryMic = async () => {
    const granted = await requestMic();
    if (granted === null) return;
    setMicModalOpen(false);
    if (granted) goListening();
    else toast(SETTINGS_GUIDE_MESSAGE);
  };

  const fillExample = (example: string) => {
    setText(example);
    inputRef.current?.focus();
  };

  return (
    <S.Page>
      <S.Content>
        <ResumeBanner />
        <S.Greeting>
          <S.Header>
            <S.TextGroup>
              <S.Hello>{nickname ? `안녕하세요, ${nickname}님` : '안녕하세요, 요리사님'}</S.Hello>
              <S.Title>
                어떤 날을
                <br />
                준비할까요?
              </S.Title>
            </S.TextGroup>
            <S.MoleBox>
              <S.Mole pose="idle" width="7.1625rem" />
            </S.MoleBox>
          </S.Header>

          <S.CookToggle role="radiogroup" aria-label="장보기 방식">
            <S.CookTrack>
              <S.CookIndicator
                $index={COOK_MODES.findIndex(({ value }) => value === cookMode)}
                $count={COOK_MODES.length}
                aria-hidden
              />
              {COOK_MODES.map(({ value, label }) => (
                <S.CookOption
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={cookMode === value}
                  $selected={cookMode === value}
                  disabled={isPending}
                  onClick={() => setCookMode(value)}
                >
                  {label}
                </S.CookOption>
              ))}
            </S.CookTrack>
          </S.CookToggle>
          <S.Guide>{guide}</S.Guide>
        </S.Greeting>

        <Card as="section" $radius={20} aria-labelledby="ai-cart-examples">
          <S.ExamplesLabel id="ai-cart-examples">이렇게 한 번만 말하면 돼요</S.ExamplesLabel>
          <S.ExampleList>
            {SITUATION_EXAMPLES.map((example) => (
              <li key={example}>
                <S.ExampleBubble
                  type="button"
                  disabled={isPending}
                  onClick={() => fillExample(example)}
                >
                  “{example}”
                </S.ExampleBubble>
              </li>
            ))}
          </S.ExampleList>
        </Card>

        {popularCombos?.length ? (
          <S.Popular aria-labelledby="ai-cart-popular">
            <S.PopularHeading>
              <S.PopularTitle id="ai-cart-popular">요즘 인기 있는 조합</S.PopularTitle>
              <S.PopularHint>자동으로 넘어가요</S.PopularHint>
            </S.PopularHeading>
            <PopularCarousel combos={popularCombos} />
          </S.Popular>
        ) : null}
      </S.Content>

      <S.InputArea ref={inputAreaRef} onSubmit={handleSubmit} aria-busy={isPending}>
        <S.InputBar ref={inputBarRef}>
          <S.Input
            ref={inputRef}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="어떤 날인지 말해 주세요"
            aria-label="어떤 날인지 입력"
            enterKeyHint="send"
            readOnly={isPending}
          />
          {hasText ? (
            <S.RoundButton type="submit" aria-label="보내기" disabled={isPending}>
              <ArrowUpIcon />
            </S.RoundButton>
          ) : (
            <S.RoundButton type="button" aria-label="음성으로 말하기" onClick={handleMicClick}>
              <MicIcon />
            </S.RoundButton>
          )}
        </S.InputBar>
      </S.InputArea>

      <Modal
        open={micModalOpen}
        onOpenChange={handleMicModalOpenChange}
        {...(micModal === 'denied'
          ? {
              title: '마이크 권한이 꺼져 있어요',
              description: '설정에서 허용하거나\n글자로 입력해 주세요',
              cancelLabel: '글자로 입력',
              confirmLabel: '설정 열기',
              onConfirm: retryMic,
            }
          : {
              title: '마이크를 켜 주세요',
              description: '말로 장보려면 권한이 필요해요',
              cancelLabel: '나중에',
              confirmLabel: '허용하기',
              onConfirm: allowMic,
            })}
      />
    </S.Page>
  );
}
