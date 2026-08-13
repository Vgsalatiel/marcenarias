import { useEffect, useRef, useState } from 'react';

export function useTestimonialSlider(count: number, intervalMs = 5000) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<number | null>(null);

  const startAuto = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, intervalMs);
  };

  useEffect(() => {
    startAuto();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, intervalMs]);

  const goTo = (index: number) => {
    setCurrent(index);
    startAuto();
  };

  return { current, goTo };
}
