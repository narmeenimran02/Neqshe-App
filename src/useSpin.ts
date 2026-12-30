import { useCallback, useEffect, useRef, useState } from 'react';

/** A slowly turning angle. hold() stops it, then it carries on after a short pause. */
export function useSpin(active = true, direction: 1 | -1 = 1) {
  const [angle, setAngle] = useState(0);
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hold = useCallback((resumeAfter?: number) => {
    clearTimeout(timer.current);
    setHeld(true);
    if (resumeAfter !== undefined) timer.current = setTimeout(() => setHeld(false), resumeAfter);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!active || held) return;
    let frame: number;
    let last: number | undefined;
    const tick = (now: number) => {
      if (last !== undefined) {
        const elapsed = now - last;
        setAngle((a) => a + elapsed * 0.0006 * direction);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, direction, held]);

  return { angle, setAngle, hold };
}
