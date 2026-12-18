import { useEffect, useRef } from 'react';

export function useBackToClose(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const key = Math.random().toString(36).slice(2);
    let pushed = false;
    let closedByBack = false;

    // StrictMode에서 effect가 두 번 돌 때 기록이 꼬이지 않게 다음 틱에 쌓음
    const timer = window.setTimeout(() => {
      window.history.pushState({ ...window.history.state, __overlay: key }, '');
      pushed = true;
    }, 0);

    const handlePopState = () => {
      closedByBack = true;
      onCloseRef.current();
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', handlePopState);
      if (pushed && !closedByBack && window.history.state?.__overlay === key) {
        window.history.back();
      }
    };
  }, [open]);
}
