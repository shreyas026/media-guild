"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { seats, rosterNote } from "@/content/team";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { useIsTouch, usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/cn";
import { Magnetic } from "@/components/ui/magnetic";

const spans = [
  "md:col-span-2 xl:col-span-2",
  "",
  "",
  "",
  "",
  "",
  "",
];

function CrewCard({
  seat,
  index,
}: {
  seat: (typeof seats)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const touch = useIsTouch();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || touch) return;

    const rotateX = gsap.quickTo(el, "rotateX", {
      duration: 0.7,
      ease: "power3.out",
    });
    const rotateY = gsap.quickTo(el, "rotateY", {
      duration: 0.7,
      ease: "power3.out",
    });

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      rotateX((0.5 - y) * 5.5);
      rotateY((x - 0.5) * 5.5);
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
    };

    const onLeave = () => {
      rotateX(0);
      rotateY(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(el);
    };
  }, [reduced, touch]);

  return (
    <div className={cn("[perspective:1100px]", spans[index])}>
      <article
        ref={ref}
        className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden border border-bone/15 bg-ink-deep p-5 transition-colors duration-500 will-change-transform hover:border-crimson/60 md:min-h-[22rem] md:p-6 [transform-style:preserve-3d]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(20rem 20rem at var(--mx, 50%) var(--my, 50%), rgba(204,52,51,0.16), transparent 68%)",
          }}
        />

        <div className="relative flex items-start justify-between gap-4">
          <span className="label text-crimson">Seat {seat.index}</span>
          <span className="label text-right text-smoke-dim">
            {seat.department}
          </span>
        </div>

        <span
          aria-hidden
          className="display pointer-events-none absolute -bottom-8 -right-2 select-none text-[10rem] leading-none text-bone/[0.035] transition-colors duration-500 group-hover:text-crimson/10"
        >
          {seat.index}
        </span>

        <div className="relative mt-auto pt-16">
          <p className="editorial max-w-[32ch] text-[clamp(1.05rem,1.5vw,1.3rem)] leading-snug text-crimson">
            {seat.persona}
          </p>
          <h3
            className={cn(
              "display mt-3 leading-[0.9] text-bone",
              index === 0
                ? "text-[clamp(2.4rem,4.2vw,4.4rem)]"
                : "text-[clamp(1.8rem,2.7vw,2.9rem)]",
            )}
          >
            {seat.role}
          </h3>

          {seat.person ? (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-bone">
              {seat.person.name}
              {seat.person.credit ? (
                <span className="text-smoke-dim"> / {seat.person.credit}</span>
              ) : null}
            </p>
          ) : null}

          <p className="mt-4 max-w-[42ch] text-xs leading-relaxed text-smoke-dim transition-colors duration-500 group-hover:text-smoke md:text-sm">
            {seat.description}
          </p>
        </div>

        <div className="relative mt-5 flex items-center justify-between border-t border-bone/10 pt-3">
          <span className="label text-smoke-dim">The Guild</span>
          <span className="h-px w-8 bg-crimson/60 transition-all duration-500 group-hover:w-14" />
        </div>
      </article>
    </div>
  );
}

export function CrewGrid() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {seats.map((seat, index) => (
          <CrewCard key={seat.index} seat={seat} index={index} />
        ))}

        <div className="md:col-span-2 xl:col-span-1">
          <div className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden bg-crimson p-5 text-ink md:min-h-[22rem] md:p-6">
            <div className="flex items-start justify-between gap-4">
              <span className="label text-ink/60">Open seat</span>
              <span className="label text-ink/60">Next batch</span>
            </div>

            <div className="mt-auto">
              <p className="editorial text-[clamp(1.05rem,1.5vw,1.3rem)] leading-snug text-ink/70">
                The one who walks in next.
              </p>
              <h3 className="display mt-3 text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[0.86]">
                Bring us
                <br />
                a story<span className="text-bone">.</span>
              </h3>
              <p className="mt-4 max-w-[32ch] text-xs leading-relaxed text-ink/70">
                If you photograph, film, cut, host, direct, design or simply
                refuse to stop looking — there is a seat in this room for you.
              </p>
            </div>

            <Magnetic className="relative mt-6 w-full">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 border-t border-ink/30 pt-4"
                data-cursor-label="DM us"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                  DM @media.guild_
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/30 transition-colors duration-300 group-hover:bg-ink group-hover:text-bone">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t border-bone/10 pt-5 md:flex-row md:items-start md:justify-between">
        <p className="max-w-[72ch] text-xs leading-relaxed text-smoke-dim">
          {rosterNote}
        </p>
        <p className="label shrink-0 text-bone">
          Same room / next batch
        </p>
      </div>
    </>
  );
}
