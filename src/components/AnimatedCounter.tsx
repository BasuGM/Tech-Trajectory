"use client";

import { useEffect, useRef, useState } from "react";
import { formatCompact } from "@/lib/format";

export function AnimatedCounter({
  value,
  format = formatCompact,
  className,
}: {
  value: number;
  format?: (value: number) => string;
  className?: string;
}) {
  const [shown, setShown] = useState(value);
  const frame = useRef(0);
  const fromRef = useRef(value);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    const duration = 420;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (value - from) * eased);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value]);

  return (
    <span className={`tabular counter ${className ?? ""}`}>
      {format(shown)}
    </span>
  );
}
