import { useContext, useEffect, useRef } from 'react';
import { UNSAFE_DataRouterContext } from 'react-router';

export function useBackToClose(open: boolean, onClose: () => void, onAfterClose?: () => void) {
  const onCloseRef = useRef(onClose);
  const onAfterCloseRef = useRef(onAfterClose);
  const openRef = useRef(open);
  const isMountedRef = useRef(true);
  const pendingBackHandlerRef = useRef<(() => void) | null>(null);
  // React 상태(useNavigation)는 transition으로 늦게 반영돼서 router 상태를 직접 읽음
  const router = useContext(UNSAFE_DataRouterContext)?.router;

  useEffect(() => {
    onCloseRef.current = onClose;
    onAfterCloseRef.current = onAfterClose;
    openRef.current = open;
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (pendingBackHandlerRef.current) {
        window.removeEventListener('popstate', pendingBackHandlerRef.current);
        pendingBackHandlerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (pendingBackHandlerRef.current) {
      window.removeEventListener('popstate', pendingBackHandlerRef.current);
      pendingBackHandlerRef.current = null;
    }

    const key = Math.random().toString(36).slice(2);
    let pushed = false;
    let closedByBack = false;

    // StrictMode에서 effect가 두 번 돌 때 기록이 꼬이지 않게 다음 틱에 쌓음
    const timer = window.setTimeout(() => {
      window.history.pushState({ ...window.history.state, __overlay: key }, '');
      pushed = true;
    }, 0);

    const handlePopState = () => {
      // 위에 겹친 오버레이가 닫혀 내 기록으로 돌아온 경우는 무시
      if (window.history.state?.__overlay === key) return;
      closedByBack = true;
      onCloseRef.current();
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', handlePopState);
      // 오버레이에서 다른 화면으로 이동 중이면 되돌리지 않음 (back이 이동을 취소함)
      const navigating = (router?.state.navigation.state ?? 'idle') !== 'idle';
      if (pushed && !closedByBack && !navigating && window.history.state?.__overlay === key) {
        if (isMountedRef.current && onAfterCloseRef.current) {
          const handleBackSettled = () => {
            if (window.history.state?.__overlay === key) return;
            window.removeEventListener('popstate', handleBackSettled);
            if (pendingBackHandlerRef.current === handleBackSettled) {
              pendingBackHandlerRef.current = null;
            }
            if (isMountedRef.current && !openRef.current) {
              onAfterCloseRef.current?.();
            }
          };
          pendingBackHandlerRef.current = handleBackSettled;
          window.addEventListener('popstate', handleBackSettled);
        }
        window.history.back();
        return;
      }

      if (isMountedRef.current && onAfterCloseRef.current) {
        queueMicrotask(() => {
          if (isMountedRef.current && !openRef.current) {
            onAfterCloseRef.current?.();
          }
        });
      }
    };
  }, [open, router]);
}
