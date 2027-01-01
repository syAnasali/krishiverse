"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  format?: (val: number) => string;
  durationMs?: number;
  className?: string;
}

/** Mechanical dial-style eased counter for scores, rupee figures, and crop age. */
export function AnimatedNumber({
  value,
  format = (v) => String(Math.round(v)),
  durationMs = 460,
  className,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState<number>(value);
  const currentRef = useRef<number>(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const targetVal = value;
    if (startVal === targetVal || !Number.isFinite(targetVal)) {
      currentRef.current = targetVal;
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      currentRef.current = targetVal;
      const frame = requestAnimationFrame(() => setDisplay(targetVal));
      return () => cancelAnimationFrame(frame);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Crisp decelerating cubic settle (like a brass balance scale coming to rest)
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (targetVal - startVal) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetVal;
        setDisplay(targetVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return <span className={className}>{format(display)}</span>;
}
