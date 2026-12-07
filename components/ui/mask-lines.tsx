"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/cn";

type MaskLinesProps = {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  playOnLoad?: boolean;
  start?: string;
};

export function MaskLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.1,
  playOnLoad = false,
  start = "top 88%",
}: MaskLinesProps) {
  const scope = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const targets = scope.current?.querySelectorAll("[data-mask-line]");
      if (!targets?.length) return;

      if (reduced) {
        gsap.set(targets, { yPercent: 0, rotate: 0 });
        return;
      }

      gsap.fromTo(
        targets,
        { yPercent: 118, rotate: 2.5 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.25,
          delay,
          stagger,
          ease: "expo.out",
          ...(playOnLoad
            ? {}
            : {
                scrollTrigger: {
                  trigger: scope.current,
                  start,
                  once: true,
                },
              }),
        },
      );
    },
    { scope, dependencies: [reduced, delay, stagger, playOnLoad, start] },
  );

  return (
    <span ref={scope} className={cn("block", className)}>
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.08em]">
          <span
            data-mask-line
            className={cn("block will-change-transform", lineClassName)}
          >
            {line}
          </span>
        </span>
      ))}
    </span>
  );
}
