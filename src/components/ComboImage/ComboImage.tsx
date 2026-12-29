import { useState, type ComponentProps } from 'react';
import defaultCombo from '@/assets/images/mole/default-combo.webp';

interface ComboImageProps extends Omit<ComponentProps<'img'>, 'src' | 'onError'> {
  src?: string | null;
  fallbackSrc?: string | null;
}

export default function ComboImage({ src, fallbackSrc, alt = '', ...rest }: ComboImageProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const current =
    [src, fallbackSrc].find((candidate): candidate is string =>
      Boolean(candidate && !failed.includes(candidate)),
    ) ?? defaultCombo;

  return (
    <img
      {...rest}
      src={current}
      alt={alt}
      onError={() => current !== defaultCombo && setFailed((prev) => [...prev, current])}
    />
  );
}
