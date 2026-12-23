import { useEffect, useRef } from 'react';

const RMS_FLOOR = 0.01;
const RMS_RANGE = 0.2;
const SMOOTHING = 0.2;

const isIOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function useMicLevel(active: boolean, onLevel: (level: number) => void) {
  const onLevelRef = useRef(onLevel);
  onLevelRef.current = onLevel;

  useEffect(() => {
    if (!active || !navigator.mediaDevices?.getUserMedia || isIOS()) return;
    let cancelled = false;
    let frame = 0;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;

    const setLevel = (level: number) => onLevelRef.current(level);

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((media) => {
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        context = new AudioContext();
        context.resume().catch(() => undefined);
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        context.createMediaStreamSource(media).connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);
        let level = 0;

        const tick = () => {
          analyser.getByteTimeDomainData(samples);
          let sum = 0;
          for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
          const rms = Math.sqrt(sum / samples.length);
          const target = Math.min(1, Math.max(0, (rms - RMS_FLOOR) / RMS_RANGE));
          level += (target - level) * SMOOTHING;
          setLevel(level);
          frame = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => setLevel(0));

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      void context?.close();
      setLevel(0);
    };
  }, [active]);
}
