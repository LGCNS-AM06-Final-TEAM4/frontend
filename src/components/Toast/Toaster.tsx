import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useToastStore, type ToastType } from '@/stores/useToastStore';
import { TOAST_REGION_ATTR } from './keepOpenOnToast';
import * as S from './Toaster.styles';

const DURATION = 3000;

const ICON: Record<Exclude<ToastType, 'info'>, ReactNode> = {
  danger: '!',
  positive: '↓',
  saved: <S.Check />,
  deleted: <S.Trash />,
};

export default function Toaster() {
  const current = useToastStore((state) => state.current);
  const hide = useToastStore((state) => state.hide);
  const bottomInset = useToastStore((state) => state.bottomInset);
  const extraBottomInset = useToastStore((state) => state.extraBottomInset);

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => hide(current.id), current.duration ?? DURATION);
    return () => window.clearTimeout(timer);
  }, [current, hide]);

  return createPortal(
    <S.Region
      role="status"
      aria-live="polite"
      {...{ [TOAST_REGION_ATTR]: '' }}
      style={{
        bottom: bottomInset
          ? `calc(${bottomInset + extraBottomInset}px + 0.5rem)`
          : `calc(${extraBottomInset}px + 1.5rem + env(safe-area-inset-bottom))`,
      }}
    >
      {current && (
        <S.Toast key={current.id}>
          {current.type !== 'info' && (
            <S.Icon $type={current.type} aria-hidden>
              {ICON[current.type]}
            </S.Icon>
          )}
          <S.Message>{current.message}</S.Message>
          {current.action && (
            <S.Action
              type="button"
              onClick={() => {
                current.action?.onClick();
                hide(current.id);
              }}
            >
              {current.action.label}
            </S.Action>
          )}
        </S.Toast>
      )}
    </S.Region>,
    document.body,
  );
}
