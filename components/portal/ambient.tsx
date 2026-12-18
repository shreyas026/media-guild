"use client";

import { useEffect, useRef } from "react";

export function PortalAmbient({
  variant = "portal",
}: {
  variant?: "portal" | "login";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let nextX = 0;
    let nextY = 0;

    const paint = () => {
      frame = 0;
      element.style.setProperty("--spot-x", `${nextX}px`);
      element.style.setProperty("--spot-y", `${nextY}px`);
    };

    const onMove = (event: PointerEvent) => {
      nextX = event.clientX;
      nextY = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="portal-ambient"
      data-variant={variant}
    >
      <div className="portal-grid-lines" />
      <div className="portal-orb portal-orb-a" />
      <div className="portal-orb portal-orb-b" />
      <div className="portal-orb portal-orb-c" />
      <div className="portal-spotlight" />
      <div className="portal-noise" />
    </div>
  );
}
