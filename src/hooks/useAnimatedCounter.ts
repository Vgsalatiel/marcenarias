import { useEffect, useState } from 'react';
import { useRevealOnScroll } from './useRevealOnScroll';

export function useAnimatedCounter(target: number, duration = 1800) {
  const { ref, visible } = useRevealOnScroll<HTMLSpanElement>();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.floor(current));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [visible, target, duration]);

  return { ref, value };
}
