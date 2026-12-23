import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { generatePath, useLocation, useNavigate } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import Button from '@/components/Button';
import Chip from '@/components/Chip';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib/queryKeys';
import { MOCK_EVENTS_STATE } from '@/mocks/aiCart';
import {
  clearResumableCombo,
  getConceptCards,
  getResumableCombo,
  type ResumableCombo,
} from '@/services/aiEventService';
import * as S from './AiCartEvents.styles';
import PickBadge from './PickBadge';

interface EventsState {
  text?: string;
  conditions?: string[];
}

const SCROLL_SETTLE_DELAY = 120;

export default function AiCartEvents() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: EventsState | null };
  const text = state?.text ?? MOCK_EVENTS_STATE.text;
  const conditions = state?.conditions ?? MOCK_EVENTS_STATE.conditions;
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [resumable, setResumable] = useState<ResumableCombo | null>(getResumableCombo);

  const { data: cards = [] } = useQuery({
    queryKey: queryKeys.aiCart.concepts(),
    queryFn: getConceptCards,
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

  const startNew = () => {
    clearResumableCombo();
    setResumable(null);
  };

  const selected = cards[activeIndex];

  return (
    <S.Page>
      <S.Header>
        <S.BackButton type="button" aria-label="뒤로 가기" onClick={() => navigate(-1)}>
          <BackIcon />
        </S.BackButton>
        <S.HeaderTitle>이벤트 제안</S.HeaderTitle>
        <S.HeaderSpacer aria-hidden />
      </S.Header>

      <S.Content>
        {resumable && (
          <S.ResumeBanner aria-labelledby="resume-title">
            <S.ResumeTop>
              <S.ResumeText>
                <S.ResumeTitle id="resume-title">만들던 조합이 있어요</S.ResumeTitle>
                <S.ResumeName>{resumable.title}</S.ResumeName>
              </S.ResumeText>
              <S.ResumeClose type="button" aria-label="닫기" onClick={() => setResumable(null)}>
                <CloseIcon />
              </S.ResumeClose>
            </S.ResumeTop>
            <S.ResumeActions>
              <Button variant="tertiary" size="M" onClick={startNew}>
                새로 만들기
              </Button>
              <Button variant="secondary" size="M" onClick={() => openCombo(resumable.comboId)}>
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
          <S.Dots aria-hidden>
            {cards.map(({ id }, index) => (
              <S.Dot key={id} $active={index === activeIndex} />
            ))}
          </S.Dots>
        </S.CarouselWrapper>
      </S.Content>

      <S.Footer>
        <Button fullWidth disabled={!selected} onClick={() => selected && openCombo(selected.id)}>
          조합 만들기
        </Button>
      </S.Footer>
    </S.Page>
  );
}
