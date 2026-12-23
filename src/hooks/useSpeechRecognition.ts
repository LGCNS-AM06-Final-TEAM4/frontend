import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResult>;
}
interface SpeechRecognitionErrorEvent {
  error: string;
}
interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const getRecognitionConstructor = () => {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const isSpeechRecognitionSupported = () => !!getRecognitionConstructor();

const joinText = (...parts: string[]) =>
  parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ');

const STOP_TIMEOUT = 3000;

const abortSafely = (recognition: SpeechRecognitionInstance) => {
  try {
    recognition.abort();
  } catch {
    return;
  }
};

interface Options {
  onEnd?: () => void;
  onError?: (error: string) => void;
}

export function useSpeechRecognition({ onEnd, onError }: Options = {}) {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const callbacksRef = useRef({ onEnd, onError });
  callbacksRef.current = { onEnd, onError };
  const [finalText, setFinalText] = useState('');
  const baseTextRef = useRef('');
  const finalTextRef = useRef('');
  finalTextRef.current = finalText;
  const [interimText, setInterimText] = useState('');
  const [listening, setListening] = useState(false);
  const stoppingRef = useRef<SpeechRecognitionInstance | null>(null);
  const stopTimerRef = useRef<number | undefined>(undefined);
  const [finishing, setFinishing] = useState(false);

  const finishStopping = useCallback(() => {
    window.clearTimeout(stopTimerRef.current);
    stoppingRef.current = null;
    setFinishing(false);
    setInterimText('');
  }, []);

  const start = useCallback(() => {
    const Recognition = getRecognitionConstructor();
    if (!Recognition || recognitionRef.current || stoppingRef.current) return false;

    baseTextRef.current = finalTextRef.current;
    const recognition = new Recognition();
    recognition.lang = 'ko-KR';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      if (recognition !== recognitionRef.current && recognition !== stoppingRef.current) return;
      const finals: string[] = [];
      const interims: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        (result.isFinal ? finals : interims).push(result[0].transcript);
      }
      setFinalText(joinText(baseTextRef.current, ...finals));
      setInterimText(joinText(...interims));
    };
    recognition.onerror = (event) => {
      if (recognition !== recognitionRef.current && recognition !== stoppingRef.current) return;
      callbacksRef.current.onError?.(event.error);
    };
    recognition.onend = () => {
      if (stoppingRef.current === recognition) {
        finishStopping();
        return;
      }
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setListening(false);
      setInterimText('');
      callbacksRef.current.onEnd?.();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (error) {
      recognitionRef.current = null;
      const name = error instanceof DOMException ? error.name : '';
      callbacksRef.current.onError?.(name === 'NotAllowedError' ? 'not-allowed' : 'start-failed');
      return false;
    }
    setListening(true);
    return true;
  }, [finishStopping]);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    stoppingRef.current = recognition;
    setListening(false);
    setFinishing(true);
    try {
      recognition.stop();
    } catch {
      abortSafely(recognition);
      finishStopping();
      return;
    }
    stopTimerRef.current = window.setTimeout(() => {
      abortSafely(recognition);
      finishStopping();
    }, STOP_TIMEOUT);
  }, [finishStopping]);

  useEffect(
    () => () => {
      window.clearTimeout(stopTimerRef.current);
      const recognitions = [recognitionRef.current, stoppingRef.current];
      recognitionRef.current = null;
      stoppingRef.current = null;
      recognitions.forEach((recognition) => recognition && abortSafely(recognition));
    },
    [],
  );

  return { finalText, interimText, listening, finishing, start, stop };
}
