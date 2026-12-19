import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createAutoSaver, type AutoSaverOptions } from '@/lib/autoSaver';

export function useAutoSave<T, R = unknown>(value: T, options: AutoSaverOptions<T, R>) {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  const [saver] = useState(() =>
    createAutoSaver<T, R>({
      delay: options.delay,
      save: (next) => optionsRef.current.save(next),
      isConflict:
        options.isConflict && ((error) => optionsRef.current.isConflict?.(error) ?? false),
      onSaved: (result, saved) => optionsRef.current.onSaved?.(result, saved),
      onConflict: (error) => optionsRef.current.onConflict?.(error),
    }),
  );

  const status = useSyncExternalStore(saver.subscribe, saver.getStatus);

  const lastValue = useRef(value);
  useEffect(() => {
    if (Object.is(lastValue.current, value)) return;
    lastValue.current = value;
    saver.update(value);
  }, [saver, value]);

  useEffect(() => {
    const disconnect = saver.connect();
    const flushOnHide = () => {
      if (document.visibilityState === 'hidden') void saver.flush();
    };
    document.addEventListener('visibilitychange', flushOnHide);
    return () => {
      disconnect();
      document.removeEventListener('visibilitychange', flushOnHide);
      void saver.flush();
    };
  }, [saver]);

  return { status, flush: saver.flush, retry: saver.retry, hasPending: saver.hasPending };
}
