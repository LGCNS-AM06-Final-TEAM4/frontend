import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavBarStore } from '@/stores/useNavBarStore';
import { useToastStore } from '@/stores/useToastStore';
import * as S from './SummaryBar.styles';

const SCROLL_IDLE_MS = 200;
const NAV_GAP_PX = 4;

interface SummaryBarProps {
  sum: ReactNode;
  action: ReactNode;
}

export default function SummaryBar({ sum, action }: SummaryBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const [scrolling, setScrolling] = useState(false);
  const navInset = useToastStore((state) => state.bottomInset);
  const navHidden = useNavBarStore((state) => state.hidden);
  const setToastInset = useToastStore((state) => state.setExtraBottomInset);

  useEffect(() => {
    let timer: number | undefined;
    const handleScroll = () => {
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), SCROLL_IDLE_MS);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || scrolling) {
      setToastInset(0);
      return;
    }
    setToastInset(bar.offsetHeight + NAV_GAP_PX);
    return () => setToastInset(0);
  }, [scrolling, setToastInset]);

  return (
    <S.Bar
      ref={barRef}
      inert={scrolling}
      $hidden={scrolling}
      style={navHidden ? undefined : { bottom: navInset + NAV_GAP_PX }}
    >
      <S.Sum>{sum}</S.Sum>
      {action}
    </S.Bar>
  );
}
