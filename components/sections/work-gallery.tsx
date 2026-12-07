"use client";

import {
  Aperture,
  AudioWaveform,
  Camera,
  Clapperboard,
  MonitorPlay,
  PenLine,
  Scissors,
} from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { divisions } from "@/content/divisions";

const icons = {
  film: Clapperboard,
  aperture: Aperture,
  camera: Camera,
  scissors: Scissors,
  sound: AudioWaveform,
  pen: PenLine,
  broadcast: MonitorPlay,
};

export function WorkGallery() {
  const scope = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (!track.current || !scope.current || reduced) return;

      const media = gsap.matchMedia();

      media.add("(min-width: 1024px)", () => {
        const distance = () =>
          Math.max(
            0,
            (track.current?.scrollWidth ?? 0) - window.innerWidth,
          );

        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progress.current) {
                progress.current.style.transform = `scaleX(${self.progress})`;
              }
            },
          },
        });

        return () => {
          tween.kill();
        };
      });

      return () => media.revert();
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <div ref={scope} className="relative mt-14 lg:mt-20 lg:h-screen">
      <div className="flex h-full flex-col justify-center">
        <div className="shell-wide flex items-center justify-between gap-6 pb-6 pt-4">
          <p className="label text-smoke-dim">
            Seven disciplines / one collective
          </p>
          <p className="label hidden items-center gap-3 text-bone lg:flex">
            Scroll to pan
            <span className="inline-block h-px w-10 bg-crimson" />
          </p>
          <p className="label text-bone lg:hidden">Swipe to explore</p>
        </div>

        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-6 [scrollbar-width:none] lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {divisions.map((division) => {
            const Icon = icons[division.icon];
            return (
              <article
                key={division.slug}
                className="group w-[82vw] shrink-0 snap-start sm:w-[56vw] md:w-[42vw] lg:w-[29vw] lg:max-w-[470px]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-navy">
                  <Image
                    src={division.image}
                    alt={division.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 42vw, 82vw"
                    className="object-cover opacity-70 transition duration-[1.2s] ease-out group-hover:scale-[1.06] group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
                  <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
                    <div className="absolute inset-0 bg-crimson/10 mix-blend-screen" />
                  </div>
                  <span className="label absolute left-4 top-4 text-bone">
                    {division.index}
                  </span>
                  <Icon className="absolute right-4 top-4 h-4 w-4 text-bone/60 transition-colors duration-300 group-hover:text-crimson" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                    <span className="label text-crimson">MG</span>
                    <span className="label text-bone/50">24 fps</span>
                  </div>
                </div>

                <div className="mt-4 border-t border-bone/15 pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="display text-[clamp(1.7rem,2.4vw,2.4rem)] leading-none text-bone">
                      {division.title}
                    </h3>
                    <span className="label pt-1 text-crimson">
                      /{division.index}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-smoke">{division.line}</p>
                  <p className="mt-3 max-w-[38ch] text-xs leading-relaxed text-smoke-dim">
                    {division.description}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
                    {division.capabilities.map((capability) => (
                      <li
                        key={capability}
                        className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim"
                      >
                        {capability}
                        <span className="ml-3 text-crimson/60">·</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <div className="shell-wide mt-6 hidden items-center gap-4 lg:flex">
          <span className="label text-smoke-dim">01</span>
          <div className="h-px flex-1 bg-bone/15">
            <div
              ref={progress}
              className="h-full w-full origin-left scale-x-0 bg-crimson"
            />
          </div>
          <span className="label text-smoke-dim">07</span>
        </div>
      </div>
    </div>
  );
}
