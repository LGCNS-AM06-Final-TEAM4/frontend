import { useEffect, type RefObject } from 'react';
import { useToastStore } from '@/stores/useToastStore';

export function useToastAbove(
  containerRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  enabled = true,
) {
  const setInset = useToastStore((state) => state.setExtraBottomInset);

  useEffect(() => {
    const container = containerRef.current;
    const target = targetRef.current;
    if (!enabled || !container || !target) return;
    const update = () =>
      setInset(container.getBoundingClientRect().bottom - target.getBoundingClientRect().top);
    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(target);
    return () => {
      observer.disconnect();
      setInset(0);
    };
  }, [containerRef, targetRef, enabled, setInset]);
}
