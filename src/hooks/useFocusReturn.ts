import { useRef } from 'react';

export function useFocusReturn() {
  const openerRef = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      const opener = openerRef.current;
      openerRef.current = null;
      if (!opener?.isConnected) return;
      event.preventDefault();
      opener.focus();
    },
  };
}
