import { ApiError } from './apiError';

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline' | 'conflict';

export interface AutoSaverOptions<T, R> {
  save: (value: T) => Promise<R>;
  delay?: number;
  isConflict?: (error: unknown) => boolean;
  onSaved?: (result: R, value: T) => void;
  onConflict?: (error: unknown) => void;
}

const DEFAULT_DELAY = 800;

const defaultIsConflict = (error: unknown) => error instanceof ApiError && error.status === 409;

const isNetworkError = (error: unknown) =>
  !navigator.onLine || (error instanceof ApiError && error.isNetworkError);

export function createAutoSaver<T, R = unknown>({
  save,
  delay = DEFAULT_DELAY,
  isConflict = defaultIsConflict,
  onSaved,
  onConflict,
}: AutoSaverOptions<T, R>) {
  let status: AutoSaveStatus = 'idle';
  let pending: { value: T } | null = null;
  let timer: number | undefined;
  let inFlight: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const setStatus = (next: AutoSaveStatus) => {
    if (status === next) return;
    status = next;
    listeners.forEach((listener) => listener());
  };

  const clearTimer = () => {
    window.clearTimeout(timer);
    timer = undefined;
  };

  const run = async (): Promise<void> => {
    if (inFlight) {
      await inFlight;
      return pending ? run() : undefined;
    }
    if (!pending) return;
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }

    const { value } = pending;
    pending = null;
    setStatus('saving');

    inFlight = (async () => {
      try {
        const result = await save(value);
        onSaved?.(result, value);
        if (!pending) setStatus('saved');
      } catch (error) {
        if (isConflict(error)) {
          pending = null;
          setStatus('conflict');
          onConflict?.(error);
        } else {
          pending ??= { value };
          setStatus(isNetworkError(error) ? 'offline' : 'error');
        }
      } finally {
        inFlight = null;
      }
    })();

    await inFlight;
    if (pending && status === 'saving' && timer === undefined) return run();
  };

  const schedule = () => {
    clearTimer();
    timer = window.setTimeout(() => {
      timer = undefined;
      void run();
    }, delay);
  };

  const handleOnline = () => {
    if (pending) void run();
  };
  const handleOffline = () => {
    if (pending) setStatus('offline');
  };

  return {
    getStatus: () => status,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update: (value: T) => {
      pending = { value };
      if (!navigator.onLine) {
        clearTimer();
        setStatus('offline');
        return;
      }
      schedule();
    },
    flush: () => {
      clearTimer();
      return run();
    },
    retry: () => {
      clearTimer();
      return run();
    },
    hasPending: () => pending !== null || timer !== undefined || inFlight !== null,
    connect: () => {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    },
  };
}

export type AutoSaver<T, R = unknown> = ReturnType<typeof createAutoSaver<T, R>>;
