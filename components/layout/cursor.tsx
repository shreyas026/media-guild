"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useIsTouch, usePrefersReducedMotion } from "@/lib/hooks";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);
  const [inverted, setInverted] = useState(false);
  const touch = useIsTouch();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (touch || reduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const dotEl = dot.current;
    const ringEl = ring.current;
    if (!dotEl || !ringEl) return;

    gsap.set([dotEl, ringEl], { xPercent: -50, yPercent: -50 });

    const dotX = gsap.quickTo(dotEl, "x", { duration: 0.12, ease: "power2.out" });
    const dotY = gsap.quickTo(dotEl, "y", { duration: 0.12, ease: "power2.out" });
    const ringX = gsap.quickTo(ringEl, "x", { duration: 0.5, ease: "power3.out" });
    const ringY = gsap.quickTo(ringEl, "y", { duration: 0.5, ease: "power3.out" });

    let shown = false;

    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);

      document.documentElement.style.setProperty(
        "--cursor-x",
        `${event.clientX}px`,
      );
      document.documentElement.style.setProperty(
        "--cursor-y",
        `${event.clientY}px`,
      );

      if (!shown) {
        shown = true;
        setVisible(true);
      }
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest("a, button, [data-cursor]");
      const invert = Boolean(target.closest("[data-cursor-invert]"));
      setInverted(invert);

      if (!interactive) {
        setLabel("");
        gsap.to(ringEl, {
          scale: 1,
          borderColor: invert
            ? "rgba(5,7,13,0.55)"
            : "rgba(244,239,231,0.55)",
          duration: 0.35,
          ease: "power3.out",
        });
        return;
      }

      const nextLabel = interactive.getAttribute("data-cursor-label") ?? "";
      setLabel(nextLabel);
      gsap.to(ringEl, {
        scale: nextLabel ? 2.35 : 1.65,
        borderColor: nextLabel
          ? "#CC3433"
          : invert
            ? "rgba(5,7,13,0.9)"
            : "rgba(244,239,231,0.9)",
        duration: 0.4,
        ease: "power3.out",
      });
    };

    const onLeave = () => {
      shown = false;
      setVisible(false);
      setLabel("");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([dotEl, ringEl]);
    };
  }, [touch, reduced]);

  if (touch || reduced) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] hidden md:block"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        ref={dot}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-bone mix-blend-difference"
      />
      <div
        ref={ring}
        className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-bone/55"
      >
        <span
          className={
            inverted
              ? "label scale-[0.42] whitespace-nowrap text-ink"
              : "label scale-[0.42] whitespace-nowrap text-bone"
          }
        >
          {label}
        </span>
      </div>
      <div
        className="fixed left-0 top-0 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          opacity: inverted ? 0.16 : 0.3,
          background:
            "radial-gradient(circle, rgba(204,52,51,0.22) 0%, rgba(204,52,51,0.05) 45%, transparent 70%)",
          left: "var(--cursor-x)",
          top: "var(--cursor-y)",
        }}
      />
    </div>
  );
}
