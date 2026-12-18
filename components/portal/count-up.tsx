"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CountUp({
  value,
  duration = 760,
}: {
  value: number | string;
  duration?: number;
}) {
  const numeric =
    typeof value === "number"
      ? value
      : /^\d+$/.test(value.trim())
        ? Number(value)
        : null;
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true,
  );
  const [display, setDisplay] = useState<number | null>(null);

  useEffect(() => {
    if (reduced || numeric === null || numeric === 0) return;

    let frame = 0;
    let startedAt: number | null = null;

    const tick = (now: number) => {
      if (startedAt === null) {
        startedAt = now;
        setDisplay(0);
        frame = requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(numeric * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, numeric, reduced]);

  if (numeric === null) return <>{value}</>;
  const shown = reduced || display === null ? numeric : display;
  return <>{shown.toLocaleString("en-IN")}</>;
}
