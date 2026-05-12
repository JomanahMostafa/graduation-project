import { useEffect, useState, useRef } from 'react';

/**
 * Animates a numeric value from 0 to `end` over `durationMs`.
 * Calls `onUpdate` with the current number each frame (for formatting in UI).
 */
export function useCountUp(end, durationMs = 1400, decimals = 0, enabled = true) {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setValue(end);
      return;
    }

    startTimeRef.current = null;

    const step = (now) => {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - t) ** 3;
      const current = t >= 1 ? end : end * eased;
      setValue(
        decimals > 0
          ? Math.round(current * 10 ** decimals) / 10 ** decimals
          : Math.round(current)
      );
      if (t < 1) frameRef.current = requestAnimationFrame(step);
    };

    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [end, durationMs, decimals, enabled]);

  return value;
}
