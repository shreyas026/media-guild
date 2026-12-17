"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { creed } from "@/content/creed";
import { MaskLines } from "@/components/ui/mask-lines";
import { Magnetic } from "@/components/ui/magnetic";

function Perforations({ position }: { position: "top" | "bottom" }) {
  return (
    <div
      aria-hidden
      className={
        position === "top"
          ? "pointer-events-none absolute inset-x-0 top-0 h-7 border-b border-ink/15"
          : "pointer-events-none absolute inset-x-0 bottom-0 h-7 border-t border-ink/15"
      }
    >
      <div
        className={
          position === "top"
            ? "absolute inset-x-4 top-2 flex justify-between"
            : "absolute inset-x-4 bottom-2 flex justify-between"
        }
      >
        {Array.from({ length: 32 }).map((_, index) => (
          <span
            key={index}
            className="h-2 w-2 rounded-[1px] bg-ink/15 md:h-3 md:w-3"
          />
        ))}
      </div>
    </div>
  );
}

export function Creed() {
  const scope = useRef<HTMLElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (!scope.current) return;

      if (reduced) {
        gsap.set("[data-creed-line]", { x: 0 });
        return;
      }

      const lines = gsap.utils.toArray<HTMLElement>("[data-creed-line]");

      const drift = (values: number[]) => {
        lines.forEach((line, index) => {
          gsap.fromTo(
            line,
            { x: 0 },
            {
              x: values[index % values.length],
              ease: "none",
              scrollTrigger: {
                trigger: scope.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
        });
      };

      const media = gsap.matchMedia();
      media.add("(min-width: 768px)", () => drift([-44, 34, -22]));
      media.add("(max-width: 767px)", () => drift([-10, 8, -6]));

      if (stamp.current) {
        gsap.to(stamp.current, {
          rotate: 160,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      }

      const onMove = (event: PointerEvent) => {
        if (!scope.current) return;
        const rect = scope.current.getBoundingClientRect();
        scope.current.style.setProperty(
          "--creed-x",
          `${event.clientX - rect.left}px`,
        );
        scope.current.style.setProperty(
          "--creed-y",
          `${event.clientY - rect.top}px`,
        );
      };

      scope.current.addEventListener("pointermove", onMove);

      return () => {
        scope.current?.removeEventListener("pointermove", onMove);
        media.revert();
      };
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section
      id="creed"
      ref={scope}
      data-cursor-invert
      className="relative overflow-hidden bg-bone text-ink"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(30rem 30rem at var(--creed-x, 68%) var(--creed-y, 32%), rgba(204,52,51,0.11), transparent 72%)",
        }}
      />

      <Perforations position="top" />

      <div className="shell relative pb-[var(--chapter-pad)] pt-[calc(var(--chapter-pad)+0.5rem)]">
        <header className="flex flex-wrap items-start justify-between gap-6 border-t border-ink/20 pt-5">
          <p className="label flex items-center gap-5 text-ink/60">
            <span className="text-crimson">02</span>
            <span>The standing order</span>
          </p>
          <p className="label max-w-[22rem] text-left leading-relaxed text-ink/45 md:text-right">
            The line we keep on set.
            <br />
            The standard we keep after.
          </p>
        </header>

        <div className="mt-10 grid items-end gap-8 lg:mt-14 lg:grid-cols-12">
          <h2 className="lg:col-span-9">
            <span className="sr-only">{creed.title}</span>
            <MaskLines
              className="mt-2"
              delay={0.05}
              stagger={0.12}
              lines={[
                <span
                  key="follow"
                  data-creed-line
                  aria-hidden
                  className="display block text-[clamp(3.6rem,13.6vw,12.5rem)] leading-[0.78] will-change-transform"
                >
                  Follow
                </span>,
                <span
                  key="your"
                  data-creed-line
                  aria-hidden
                  className="display text-stroke-ink block pl-[10vw] text-[clamp(3.6rem,13.6vw,12.5rem)] leading-[0.78] will-change-transform md:pl-[16vw]"
                >
                  Your
                </span>,
                <span
                  key="passion"
                  data-creed-line
                  aria-hidden
                  className="display block text-[clamp(3.6rem,13.6vw,12.5rem)] leading-[0.78] text-crimson will-change-transform"
                >
                  Passion
                  <span className="text-ink">.</span>
                </span>,
              ]}
            />
          </h2>

          <div className="flex flex-col justify-end gap-6 lg:col-span-3">
            <div
              ref={stamp}
              aria-hidden
              className="relative mx-auto h-24 w-24 text-ink/70 md:h-28 md:w-28 lg:mx-0"
            >
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <defs>
                  <path
                    id="creed-arc"
                    d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
                  />
                </defs>
                <text className="fill-current font-mono text-[6px] uppercase tracking-[0.22em]">
                  <textPath href="#creed-arc">
                    Follow your passion · MG · Follow your passion · MG ·
                  </textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center text-xl text-crimson">
                ✦
              </span>
            </div>

            <p className="editorial text-center text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.15] text-ink lg:text-left">
              The Guild&apos;s only standing instruction.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-ink/20 pt-8 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="editorial text-[clamp(1.7rem,3.2vw,2.7rem)] leading-[1.06] text-ink">
              {creed.lead}
            </p>
            <Magnetic className="mt-8">
              <a
                href="#work"
                className="group inline-flex items-center gap-3 border border-ink/25 px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:bg-ink hover:text-bone"
                data-cursor-label="See it"
              >
                See what it looks like
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
          </div>

          <div className="grid gap-5 text-sm leading-relaxed text-ink/70 md:grid-cols-2 lg:col-span-6 lg:col-start-7 md:text-base">
            {creed.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <ol className="mt-16 grid gap-px border border-ink/15 bg-ink/15 md:grid-cols-3">
          {creed.principles.map((principle) => (
            <li
              key={principle.index}
              className="group relative bg-bone p-6 transition-colors duration-500 hover:bg-ink hover:text-bone md:p-7"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="label text-crimson">{principle.index}</span>
                <span className="h-px w-8 bg-ink/20 transition-colors duration-500 group-hover:bg-bone/30" />
              </div>
              <h3 className="display mt-10 text-[clamp(1.8rem,2.8vw,2.5rem)] leading-none transition-colors duration-500 group-hover:text-bone">
                {principle.title}
              </h3>
              <p className="mt-4 max-w-[34ch] text-xs leading-relaxed text-ink/60 transition-colors duration-500 group-hover:text-smoke md:text-sm">
                {principle.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
