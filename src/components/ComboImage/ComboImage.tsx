import { useState, type ComponentProps } from 'react';
import defaultCombo from '@/assets/images/mole/default-combo.webp';

interface ComboImageProps extends Omit<ComponentProps<'img'>, 'src' | 'onError'> {
  src?: string | null;
  fallbackSrc?: string | null;
}

export default function ComboImage({ src, fallbackSrc, alt = '', ...rest }: ComboImageProps) {
  const sourceKey = `${src ?? ''}\n${fallbackSrc ?? ''}`;
  const [failures, setFailures] = useState<{ key: string; urls: string[] }>({
    key: sourceKey,
    urls: [],
  });
  const failed = failures.key === sourceKey ? failures.urls : [];
  const current =
    [src, fallbackSrc].find((candidate): candidate is string =>
      Boolean(candidate && !failed.includes(candidate)),
    ) ?? defaultCombo;

  const onError = () => {
    if (current === defaultCombo) return;
    setFailures((prev) => ({
      key: sourceKey,
      urls: prev.key === sourceKey ? [...prev.urls, current] : [current],
    }));
  };

  return <img {...rest} src={current} alt={alt} onError={onError} />;
}
