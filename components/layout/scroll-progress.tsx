"use client";

import { useEffect, useRef } from "react";
import { nav } from "@/content/site";

export function ScrollProgress() {
  const fill = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const chapter = useRef<HTMLSpanElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const total = String(nav.length).padStart(2, "0");

  useEffect(() => {
    let frame = 0;
    let active = "";

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (fill.current) {
        fill.current.style.transform = `scaleY(${ratio})`;
      }
      if (bar.current) {
        bar.current.style.transform = `scaleX(${ratio})`;
      }
      let current: (typeof nav)[number] = nav[0];
      for (const item of nav) {
        const section = document.getElementById(item.id);
        if (!section) continue;
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          current = item;
        }
      }

      if (current.id !== active) {
        active = current.id;
        if (chapter.current) chapter.current.textContent = current.label;
        if (number.current) number.current.textContent = current.number;
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const inverted = document.getElementById("creed");
    let observer: IntersectionObserver | undefined;

    if (inverted && rail.current) {
      const railEl = rail.current;
      observer = new IntersectionObserver(
        ([entry]) => {
          railEl.style.opacity = entry.isIntersecting ? "0" : "1";
        },
        { rootMargin: "-42% 0px -42% 0px" },
      );
      observer.observe(inverted);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-bone/10"
        aria-hidden
      >
        <div
          ref={bar}
          className="h-full w-full origin-left scale-x-0 bg-crimson"
        />
      </div>

      <div
        ref={rail}
        className="pointer-events-none fixed right-6 top-1/2 z-[65] hidden -translate-y-1/2 flex-col items-end gap-4 transition-opacity duration-500 min-[1800px]:flex"
        aria-hidden
      >
        <span className="label text-smoke-dim">Scene</span>
        <span className="flex items-baseline gap-1 font-mono text-xs text-bone">
          <span ref={number}>01</span>
          <span className="text-smoke-dim">/ {total}</span>
        </span>
        <div className="relative h-36 w-px bg-bone/20">
          <div
            ref={fill}
            className="absolute inset-0 origin-top scale-y-0 bg-crimson"
          />
        </div>
        <span
          ref={chapter}
          className="label max-w-[9rem] text-right leading-relaxed"
        >
          The Guild
        </span>
      </div>

    </>
  );
}
