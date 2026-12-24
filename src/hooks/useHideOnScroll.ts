import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

type Edge = 'top' | 'bottom';

export function useHideOnScroll<T extends HTMLElement>(
  ref: RefObject<T | null>,
  edge: Edge,
  resetKey: unknown,
  enabled = true,
  threshold = 8,
) {
  const [hidden, setHidden] = useState(false);
  const [reveal, setReveal] = useState(0);

  useEffect(() => {
    setHidden(false);
  }, [resetKey]);

  useEffect(() => {
    if (!enabled) return;
    let lastY = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      const height = ref.current?.offsetHeight ?? 0;
      const distance =
        edge === 'top' ? y : document.documentElement.scrollHeight - (y + window.innerHeight);
      setReveal(Math.round(Math.min(height, Math.max(0, height - distance))));

      if (Math.abs(y - lastY) < threshold) return;
      setHidden(y > lastY && y > 0);
      lastY = y;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [ref, edge, enabled, threshold]);

  if (!enabled || !hidden) return { style: undefined, hidden: false };

  const offset = edge === 'top' ? `calc(-100% + ${reveal}px)` : `calc(100% - ${reveal}px)`;
  const style: CSSProperties = {
    transform: `translateY(${offset})`,
    transition: reveal > 0 ? 'none' : undefined,
  };
  return { style, hidden: reveal === 0 };
}
