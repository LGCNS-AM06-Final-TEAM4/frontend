import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { generatePath, Navigate, useLocation, useNavigate } from 'react-router';
import CloseIcon from '@/assets/icons/close.svg?react';
import Button from '@/components/Button';
import Chip from '@/components/Chip';
import DotIndicator from '@/components/DotIndicator';
import TopBar from '@/components/TopBar';
import { ROUTES } from '@/constants/routes';
import { toApiError } from '@/lib';
import { queryKeys } from '@/lib/queryKeys';
import { getConceptCards, type ConceptCard } from '@/services/aiEventService';
import { getDraftCombos, requestCombination, waitForCombination } from '@/services/comboService';
import { toast } from '@/stores/useToastStore';
import * as S from './AiCartEvents.styles';
import PickBadge from './PickBadge';

interface EventsState {
  text?: string;
  conditions?: string[];
  requestId?: string;
}

const SCROLL_SETTLE_DELAY = 120;
const CREATE_KEY = [...queryKeys.aiCart.concepts(), 'create'];

export default function AiCartEvents() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { state } = useLocation() as { state: EventsState | null };
  const text = state?.text;
  const conditions = state?.conditions ?? [];
  const requestId = state?.requestId;
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const { data: drafts } = useQuery({
    queryKey: queryKeys.myCombos.drafts(),
    queryFn: () => getDraftCombos(),
  });
  const latestDraft = drafts?.[0];
  const resumable = !resumeDismissed && latestDraft ? latestDraft : null;

  const create = useMutation({
    mutationKey: CREATE_KEY,
    mutationFn: async (card: ConceptCard) => {
      if (!requestId) throw new Error('requestId is missing');
      const controller = new AbortController();
      abortRef.current = controller;
      const job = await requestCombination({
        requestId,
        eventCardId: card.id,
        title: card.title,
      });
      return waitForCombination(job.jobId, controller.signal);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.myCombos.drafts() }),
  });

  const { data: cards = [] } = useQuery({
    queryKey: [...queryKeys.aiCart.concepts(), requestId],
    queryFn: () => getConceptCards(requestId ?? ''),
    enabled: !!requestId,
  });

  const tapSelectingRef = useRef(false);
  const settleTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(settleTimerRef.current), []);

  const getStep = (track: HTMLUListElement) => {
    const card = track.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + parseFloat(getComputedStyle(track).columnGap) : 0;
  };

  const syncActiveIndex = () => {
    const track = trackRef.current;
    const step = track ? getStep(track) : 0;
    if (!track || !step) return;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    setActiveIndex(
      atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(track.scrollLeft / step)),
    );
  };

  const handleScroll = () => {
    if (!tapSelectingRef.current) {
      syncActiveIndex();
      return;
    }
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(() => {
      tapSelectingRef.current = false;
      syncActiveIndex();
    }, SCROLL_SETTLE_DELAY);
  };

  const selectCard = (index: number) => {
    const track = trackRef.current;
    setActiveIndex(index);
    if (!track) return;
    const left = Math.min(index * getStep(track), track.scrollWidth - track.clientWidth);
    if (Math.abs(track.scrollLeft - left) < 1) return;
    tapSelectingRef.current = true;
    track.scrollTo({ left, behavior: 'smooth' });
  };

  const openCombo = (comboId: string) => navigate(generatePath(ROUTES.AI_CART_COMBO, { comboId }));

  const createCombo = (card: ConceptCard) => {
    if (qc.isMutating({ mutationKey: CREATE_KEY }) > 0) return;
    create.mutate(card, {
      onSuccess: (comboId) => openCombo(comboId),
      onError: (error) => toast(toApiError(error).message, { type: 'danger' }),
    });
  };

  const selected = cards[activeIndex];

  if (!text || !requestId) return <Navigate to={ROUTES.AI_CART} replace />;

  return (
    <S.Page>
      <TopBar title="이벤트 제안" transparent hideOnScroll={false} />

      <S.Content>
        {resumable && (
          <S.ResumeBanner aria-labelledby="resume-title">
            <S.ResumeTop>
              <S.ResumeText>
                <S.ResumeTitle id="resume-title">만들던 조합이 있어요</S.ResumeTitle>
                <S.ResumeName>{resumable.title}</S.ResumeName>
              </S.ResumeText>
              <S.ResumeClose size="M" aria-label="닫기" onClick={() => setResumeDismissed(true)}>
                <CloseIcon />
              </S.ResumeClose>
            </S.ResumeTop>
            <S.ResumeActions>
              <Button variant="tertiary" size="M" onClick={() => setResumeDismissed(true)}>
                새로 만들기
              </Button>
              <Button variant="secondary" size="M" onClick={() => openCombo(resumable.id)}>
                이어서 하기
              </Button>
            </S.ResumeActions>
          </S.ResumeBanner>
        )}

        <S.SectionHeader>
          <S.Said>“{text}”</S.Said>
          <S.Title>이런 분위기를 제안해볼까요?</S.Title>
          <S.Conditions>
            {conditions.map((condition) => (
              <li key={condition}>
                <Chip state="soft" tabIndex={-1}>
                  {condition}
                </Chip>
              </li>
            ))}
          </S.Conditions>
        </S.SectionHeader>

        <S.CarouselWrapper>
          <S.Track ref={trackRef} onScroll={handleScroll} aria-label="이벤트 컨셉">
            {cards.map(({ id, title, pick, image }, index) => (
              <S.CardItem key={id}>
                <S.Card
                  type="button"
                  aria-pressed={index === activeIndex}
                  aria-label={title}
                  onClick={() => selectCard(index)}
                >
                  {image && <S.CardImage src={image} alt="" />}
                  <S.CardBadgeArea>
                    <PickBadge pick={pick} />
                  </S.CardBadgeArea>
                  <S.CardBody>
                    <S.CardTitle>{title}</S.CardTitle>
                  </S.CardBody>
                </S.Card>
              </S.CardItem>
            ))}
          </S.Track>
          <DotIndicator count={cards.length} activeIndex={activeIndex} />
        </S.CarouselWrapper>
      </S.Content>

      <S.Footer>
        <Button
          fullWidth
          disabled={!selected || create.isPending}
          onClick={() => selected && createCombo(selected)}
        >
          조합 만들기
        </Button>
      </S.Footer>
    </S.Page>
  );
}
