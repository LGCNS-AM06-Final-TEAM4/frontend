import { useEffect, useRef } from 'react';
import Chip from '@/components/Chip';
import { useBackToClose } from '@/hooks/useBackToClose';
import type { HomeCategory } from '@/services/homeSwipeService';
import * as S from './HomeViews.styles';

export default function CategoryPopover({
  categories,
  selectedId,
  onSelect,
  onClose,
}: {
  categories: HomeCategory[];
  selectedId: string | null;
  onSelect: (categoryId: string | null) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useBackToClose(true, onClose);

  useEffect(() => {
    const opener = document.activeElement;
    ref.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <S.Backdrop aria-hidden onClick={onClose} />
      <S.Popover ref={ref} role="dialog" aria-label="카테고리 선택">
        <p>카테고리</p>
        <div>
          {categories.map(({ categoryId, name }) => (
            <Chip
              key={categoryId ?? '__all__'}
              state={categoryId === selectedId ? 'selected' : 'default'}
              onClick={() => onSelect(categoryId)}
            >
              {name}
            </Chip>
          ))}
        </div>
      </S.Popover>
    </>
  );
}
