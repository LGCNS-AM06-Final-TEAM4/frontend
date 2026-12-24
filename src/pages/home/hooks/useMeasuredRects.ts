import { useLayoutEffect, useState } from 'react';

export function useMeasuredRects<T>(open: boolean, measureFn: () => T, initialValue: T): T {
  const [value, setValue] = useState<T>(initialValue);

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => setValue(measureFn());
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [measureFn, open]);

  return value;
}
