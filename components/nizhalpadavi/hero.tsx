"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

const facts = [
  { label: "Edition", value: "2026" },
  { label: "Date", value: "28 Feb 2026" },
  { label: "Venue", value: "SIET Auditorium" },
  { label: "Prize pool", value: "Up to ₹40,000" },
];

export function NizhalpadaviHero() {
  const scope = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (!scope.current) return;

      if (reduced) {
        gsap.set("[data-nz-fade], [data-nz-line]", { opacity: 1, y: 0, yPercent: 0 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.15 });

      tl.fromTo(
        "[data-nz-image]",
        { scale: 1.22, opacity: 0 },
        { scale: 1, opacity: 1, duration: 2.2, ease: "power2.out" },
      )
        .fromTo(
          "[data-nz-line]",
          { yPercent: 118 },
          { yPercent: 0, duration: 1.5, stagger: 0.1, ease: "expo.out" },
          0.1,
        )
        .fromTo(
          "[data-nz-fade]",
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: "power3.out" },
          0.6,
        )
        .fromTo(
          "[data-nz-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.4, ease: "expo.inOut" },
          0.5,
        );
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section
      ref={scope}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink pb-6 pt-28 md:pt-32"
    >
      <div className="absolute inset-0" aria-hidden>
        <div data-nz-image className="absolute inset-0">
          <Image
            src="/media/nizhalpadavi/auditorium.jpg"
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover opacity-40"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(65%_60%_at_70%_20%,rgba(204,52,51,0.14),transparent_65%)]" />
      </div>

      <span
        className="display pointer-events-none absolute -right-[2vw] top-1/2 hidden -translate-y-1/2 text-[26vw] leading-none text-stroke opacity-30 lg:block"
        aria-hidden
      >
        2026
      </span>

      <div className="pointer-events-none absolute inset-y-0 left-2 hidden w-3 md:block" aria-hidden>
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            className="absolute left-0 h-4 w-2 rounded-[1px] bg-bone/12"
            style={{ top: `${index * 5.6 + 3}%` }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-2 hidden w-3 md:block" aria-hidden>
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            className="absolute right-0 h-4 w-2 rounded-[1px] bg-bone/12"
            style={{ top: `${index * 5.6 + 3}%` }}
          />
        ))}
      </div>

      <div className="shell-wide relative flex flex-1 flex-col justify-center">
        <p className="label flex items-center gap-4 text-crimson" data-nz-fade>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson" />
          Media Guild presents
        </p>

        <h1 className="display mt-8 text-[clamp(3rem,9.4vw,10rem)] leading-[0.82] text-bone">
          <span className="block overflow-hidden pb-[0.04em]">
            <span data-nz-line className="block will-change-transform">
              Nizhalpadavi
            </span>
          </span>
        </h1>

        <div className="mt-6 flex items-center gap-5" data-nz-fade>
          <span
            data-nz-rule
            className="h-px flex-1 origin-left bg-bone/20"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.5em] text-bone">
            Awards
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] text-crimson">
            2026
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p
            className="editorial max-w-[22ch] text-[clamp(1.8rem,3.6vw,3rem)] leading-[1.05] text-bone"
            data-nz-fade
          >
            From shadow
            <br />
            to spotlight.
          </p>
          <p
            className="max-w-[38ch] text-sm leading-relaxed text-smoke md:text-right"
            data-nz-fade
          >
            The national-level short film festival of Sri Shakthi Institute of
            Engineering and Technology, Coimbatore. Held inside KALAM, judged by
            filmmakers, screened for a room that came to watch.
          </p>
        </div>
      </div>

      <div className="shell-wide relative mt-14">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-bone/15 pt-6 md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} data-nz-fade>
              <dt className="label text-smoke-dim">{fact.label}</dt>
              <dd className="mt-1.5 text-sm text-bone">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-center justify-between gap-4">
          <a
            href="#archive"
            className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-smoke transition-colors hover:text-bone"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-bone/25 transition-colors group-hover:border-crimson">
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
            Read the archive
          </a>
          <p className="label hidden text-right text-smoke-dim sm:block">
            2019 — 2026 / {String(2026 - 2019 + 1).padStart(2, "0")} editions
          </p>
        </div>
      </div>
    </section>
  );
}
