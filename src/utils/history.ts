// 라우터가 history.state에 남기는 현재 기록 위치
export const getHistoryIndex = () => {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx : null;
};

export const hasPreviousHistory = () => {
  const idx = getHistoryIndex();
  return idx !== null ? idx > 0 : window.history.length > 1;
};

const HISTORY_SETTLE_MS = 150;

export const waitForHistorySettle = () =>
  new Promise<void>((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', done);
      resolve();
    };
    const timer = window.setTimeout(done, HISTORY_SETTLE_MS);
    window.addEventListener('popstate', done);
  });
