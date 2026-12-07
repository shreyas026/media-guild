"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/cn";

type MarqueeProps = {
  items: string[];
  className?: string;
  itemClassName?: string;
  separator?: string;
  separatorClassName?: string;
  speed?: number;
};

export function Marquee({
  items,
  className,
  itemClassName,
  separator = "✦",
  separatorClassName = "text-crimson",
  speed = 34,
}: MarqueeProps) {
  const skew = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = skew.current;
    if (!el || reduced) return;

    let last = window.scrollY;
    let target = 0;
    let current = 0;

    const onScroll = () => {
      const y = window.scrollY;
      target += (y - last) * 0.34;
      target = Math.max(-9, Math.min(9, target));
      last = y;
    };

    const tick = () => {
      target *= 0.9;
      current += (target - current) * 0.18;
      gsap.set(el, { skewX: current, transformOrigin: "center" });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      gsap.set(el, { skewX: 0 });
    };
  }, [reduced]);

  const row = [...items, ...items];

  return (
    <div className={cn("group flex w-full overflow-hidden", className)}>
      <div ref={skew} className="w-max shrink-0">
        <div
          className="marquee-track flex w-max shrink-0 items-center group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${speed}s` }}
        >
          {row.map((item, index) => (
            <span
              key={`${item}-${index}`}
              aria-hidden={index >= items.length ? true : undefined}
              className={cn(
                "flex shrink-0 items-center gap-6 px-6 font-mono text-[11px] uppercase tracking-[0.22em] text-smoke",
                itemClassName,
              )}
            >
              {item}
              <span className={separatorClassName} aria-hidden>
                {separator}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
