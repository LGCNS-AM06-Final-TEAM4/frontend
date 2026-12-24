import { useContext, useEffect, useRef } from 'react';
import { UNSAFE_DataRouterContext } from 'react-router';

export function useBackToClose(open: boolean, onClose: () => void, onAfterClose?: () => void) {
  const ref = useRef({
    onClose,
    onAfterClose,
    open,
    mounted: true,
    pending: null as (() => void) | null,
  });
  // React 상태(useNavigation)는 transition으로 늦게 반영돼서 router 상태를 직접 읽음
  const router = useContext(UNSAFE_DataRouterContext)?.router;

  useEffect(() => {
    Object.assign(ref.current, { onClose, onAfterClose, open });
  });

  useEffect(() => {
    const r = ref.current;
    r.mounted = true;
    return () => {
      r.mounted = false;
      if (r.pending) window.removeEventListener('popstate', r.pending);
      r.pending = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const r = ref.current;
    if (r.pending) window.removeEventListener('popstate', r.pending);
    r.pending = null;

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
      r.onClose();
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', handlePopState);
      // 오버레이에서 다른 화면으로 이동 중이면 되돌리지 않음 (back이 이동을 취소함)
      const navigating = (router?.state.navigation.state ?? 'idle') !== 'idle';
      const notify = () => r.mounted && !r.open && r.onAfterClose?.();
      if (pushed && !closedByBack && !navigating && window.history.state?.__overlay === key) {
        if (r.mounted && r.onAfterClose) {
          const onSettled = () => {
            if (window.history.state?.__overlay === key) return;
            window.removeEventListener('popstate', onSettled);
            if (r.pending === onSettled) r.pending = null;
            notify();
          };
          r.pending = onSettled;
          window.addEventListener('popstate', onSettled);
        }
        window.history.back();
        return;
      }
      if (r.mounted && r.onAfterClose) queueMicrotask(notify);
    };
  }, [open, router]);
}
