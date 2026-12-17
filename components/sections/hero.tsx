"use client";

import Image from "next/image";
import { ArrowDown, Play } from "lucide-react";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useIntroGate } from "@/lib/use-intro-gate";
import { Magnetic } from "@/components/ui/magnetic";

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const ready = useIntroGate();

  useGSAP(
    () => {
      if (!scope.current) return;

      if (reduced) {
        gsap.set(
          "[data-hero-line], [data-hero-fade], [data-hero-image]",
          { opacity: 1, y: 0, yPercent: 0, scale: 1 },
        );
        return;
      }

      const tl = gsap.timeline({ paused: !ready });

      tl.fromTo(
        "[data-hero-image]",
        { scale: 1.16, opacity: 0 },
        { scale: 1.02, opacity: 1, duration: 2.4, ease: "power2.out" },
        0,
      )
        .fromTo(
          "[data-hero-line]",
          { yPercent: 122, rotate: 2 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.6,
            stagger: 0.11,
            ease: "expo.out",
          },
          0.15,
        )
        .fromTo(
          "[data-hero-fade]",
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.09,
            ease: "power3.out",
          },
          0.55,
        )
        .fromTo(
          "[data-hero-frame]",
          { scaleY: 0, opacity: 0 },
          {
            scaleY: 1,
            opacity: 1,
            duration: 1.4,
            stagger: 0.08,
            ease: "power3.inOut",
          },
          0.4,
        );

      if (ready) tl.play();

      if (parallax.current) {
        gsap.to(parallax.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      return () => {
        tl.kill();
      };
    },
    { scope, dependencies: [ready, reduced] },
  );

  return (
    <section
      id="top"
      ref={scope}
      className="relative min-h-[100svh] overflow-hidden bg-ink"
    >
      <div className="absolute inset-0">
        <div ref={parallax} className="absolute inset-0">
          <div ref={image} data-hero-image className="absolute inset-0">
            <Image
              src="/media/hero/projector.jpg"
              alt="A vintage film projector casting a beam of light through smoke."
              fill
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="object-cover object-[62%_center]"
            />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20 md:via-ink/70 md:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/70" />
        <div
          className="absolute inset-0 opacity-60 mix-blend-screen"
          style={{
            background:
              "radial-gradient(60% 70% at 72% 42%, rgba(204,52,51,0.16), transparent 65%)",
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-6 bottom-6 top-24 z-10 hidden md:block">
        <span
          data-hero-frame
          className="absolute left-0 top-0 h-10 w-px origin-top bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute left-0 top-0 h-px w-10 origin-left bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute right-0 top-0 h-10 w-px origin-top bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute right-0 top-0 h-px w-10 origin-right bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute bottom-0 left-0 h-10 w-px origin-bottom bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute bottom-0 left-0 h-px w-10 origin-left bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute bottom-0 right-0 h-10 w-px origin-bottom bg-bone/30"
        />
        <span
          data-hero-frame
          className="absolute bottom-0 right-0 h-px w-10 origin-right bg-bone/30"
        />
      </div>

      <div className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[120rem] flex-col px-[var(--gutter)] pb-6 pt-28 md:pt-32">
        <div className="flex items-start justify-between gap-6">
          <p className="label flex items-center gap-3" data-hero-fade>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson" />
            Reel 01 — The Guild Cut
          </p>
          <p
            className="label hidden text-right leading-relaxed md:block"
            data-hero-fade
          >
            35mm / 24 fps
            <br />
            Coimbatore, IN
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-center pt-12 md:pt-0">
          <p
            className="label mb-6 text-crimson md:mb-8"
            data-hero-fade
          >
            The official media collective of SIET
          </p>

          <h1 className="display text-[clamp(4.6rem,17.5vw,17rem)] leading-[0.78] text-bone">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line className="block will-change-transform">
                Media
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em] pl-[8vw] md:pl-[12vw]">
              <span
                data-hero-line
                className="block text-stroke will-change-transform"
              >
                Guild
              </span>
            </span>
          </h1>

          <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[34rem]" data-hero-fade>
              <p className="editorial text-[clamp(1.7rem,3.2vw,2.6rem)] leading-[1.1] text-bone">
                The story behind the story.
              </p>
              <p className="mt-5 max-w-[42ch] text-sm leading-relaxed text-smoke md:text-base">
                A student-run film and media collective. We write, shoot, cut
                and screen — then hand the camera to the next batch.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center justify-end gap-3"
              data-hero-fade
            >
              <Magnetic>
                <a
                  href="#guild"
                  className="group inline-flex items-center gap-3 bg-crimson px-5 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:bg-bone hover:text-ink md:px-6"
                  data-cursor-label="Enter"
                >
                  Enter the cut
                  <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
                </a>
              </Magnetic>

              <a
                href="#reel"
                className="group inline-flex items-center gap-3 border border-bone/25 px-5 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:border-bone/60 md:px-6"
                data-cursor-label="Play"
              >
                <Play className="h-3.5 w-3.5 fill-crimson text-crimson" />
                Watch Reel 00
                <span className="text-smoke-dim transition-colors group-hover:text-crimson">
                  / 00:23
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-bone/15 pt-5 md:mt-16">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div data-hero-fade>
              <p className="label text-crimson">Latest</p>
              <p className="mt-2 text-sm text-bone">Nizhalpadavi 2026</p>
            </div>
            <div data-hero-fade>
              <p className="label">Archive</p>
              <p className="mt-2 text-sm text-bone">Live since 2018</p>
            </div>
            <div data-hero-fade>
              <p className="label">Home</p>
              <p className="mt-2 text-sm text-bone">SIET, Coimbatore</p>
            </div>
            <a
              href="#guild"
              className="group flex items-end justify-start gap-3 md:justify-end"
              data-hero-fade
            >
              <span className="label text-bone transition-colors group-hover:text-crimson">
                Scroll to enter
              </span>
              <span className="relative flex h-9 w-5 items-start justify-center rounded-full border border-bone/30 p-1">
                <span className="h-2 w-0.5 animate-bounce rounded-full bg-crimson" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
