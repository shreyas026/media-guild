"use client";

import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

const MASK_STYLE: CSSProperties = {
  maskImage:
    "linear-gradient(100deg, #000 0%, #000 calc(var(--reveal) - 14%), transparent var(--reveal), transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(100deg, #000 0%, #000 calc(var(--reveal) - 14%), transparent var(--reveal), transparent 100%)",
};

export function MarkEvolution() {
  const scope = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scan = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const ogLabel = useRef<HTMLParagraphElement>(null);
  const genLabel = useRef<HTMLParagraphElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = stage.current;
      if (!el) return;

      if (reduced) {
        el.style.setProperty("--reveal", "56%");
        if (rail.current) rail.current.style.transform = "scaleX(0.56)";
        return;
      }

      const progress = { value: 0 };
      const paint = () => {
        const value = Math.min(112, progress.value);
        el.style.setProperty("--reveal", `${value}%`);
        if (rail.current) {
          rail.current.style.transform = `scaleX(${Math.min(1, value / 100)})`;
        }
      };

      el.style.setProperty("--reveal", "0%");
      if (rail.current) rail.current.style.transform = "scaleX(0)";

      const tl = gsap.timeline({ paused: true, onUpdate: paint });
      tl.to(progress, { value: 112, duration: 2.35, ease: "power2.inOut" }, 0.35)
        .fromTo(
          scan.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.45, ease: "power2.out" },
          0.25,
        )
        .to(
          scan.current,
          { opacity: 0, duration: 0.55, ease: "power2.in" },
          2.3,
        )
        .to(
          ogLabel.current,
          { color: "rgba(244,239,231,0.4)", duration: 0.6 },
          1.75,
        )
        .to(genLabel.current, { color: "#cc3433", duration: 0.6 }, 1.75);

      timeline.current = tl;

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 76%",
        once: true,
        onEnter: () => tl.play(),
      });

      return () => {
        trigger.kill();
        tl.kill();
      };
    },
    { scope, dependencies: [reduced] },
  );

  const replay = () => {
    timeline.current?.restart();
  };

  return (
    <div ref={scope}>
      <div className="mb-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-4">
        <p ref={ogLabel} className="label whitespace-nowrap text-bone/70">
          Colour / source
        </p>
        <div className="relative h-px overflow-hidden bg-bone/15">
          <div
            ref={rail}
            className="h-px w-full origin-left scale-x-0 bg-crimson"
          />
        </div>
        <p ref={genLabel} className="label whitespace-nowrap text-bone/70">
          Dark / cut
        </p>
      </div>

      <figure>
        <div
          ref={stage}
          role="img"
          aria-label="The full-colour Media Guild logo on paper transitions into the crimson and bone dark-screen cut."
          className="group relative aspect-square w-full touch-pan-y select-none overflow-hidden border border-bone/15 bg-ink shadow-[0_40px_120px_-60px_rgba(204,52,51,0.5)] sm:aspect-[4/3] xl:aspect-[5/4]"
          style={{ "--reveal": "0%" } as CSSProperties}
        >
          {/* Colour source: the supplied artwork on a paper lightbox. */}
          <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_20%,#fffdf8_0%,#f2eadc_52%,#dfd4c2_100%)]">
            <div className="absolute inset-0 p-[8%]">
              <div className="relative h-full w-full">
                <Image
                  src="/brand/og-lockup-trim.jpg"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-contain mix-blend-multiply [filter:sepia(0.06)_saturate(0.96)_contrast(1.02)]"
                />
              </div>
            </div>
            <div
              aria-hidden
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(5,7,13,0.12) 0.5px, transparent 0.5px)",
                backgroundSize: "5px 5px",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#d8cbb7]/60 to-transparent" />
          </div>

          {/* Dark-screen cut: the same artwork, graded for the dark UI. */}
          <div
            className="absolute inset-0 bg-ink"
            style={MASK_STYLE}
          >
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(58%_62%_at_72%_30%,rgba(204,52,51,0.24),transparent_68%)]"
            />
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.1]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(244,239,231,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(244,239,231,0.4) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
            <div className="absolute inset-0 p-[8%]">
              <div className="relative h-full w-full">
                <Image
                  src="/brand/media-guild-lockup-bone.png"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-contain drop-shadow-[0_0_38px_rgba(204,52,51,0.2)]"
                />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/80 to-transparent" />
          </div>

          {/* The soft leading edge of the cut. */}
          <div
            ref={scan}
            aria-hidden
            className="pointer-events-none absolute inset-y-[-8%] z-10 w-[26%] -translate-x-1/2 rotate-[10deg] bg-[linear-gradient(90deg,transparent,rgba(244,239,231,0.16),rgba(204,52,51,0.3),rgba(244,239,231,0.12),transparent)] opacity-0 blur-2xl mix-blend-screen"
            style={{ left: "calc(var(--reveal) - 7%)" }}
          />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-4 z-10 border border-bone/10 md:inset-5"
          >
            <span className="absolute -left-px -top-px h-6 w-px bg-crimson/70" />
            <span className="absolute -left-px -top-px h-px w-6 bg-crimson/70" />
            <span className="absolute -right-px -top-px h-6 w-px bg-crimson/70" />
            <span className="absolute -right-px -top-px h-px w-6 bg-crimson/70" />
            <span className="absolute -bottom-px -left-px h-6 w-px bg-crimson/70" />
            <span className="absolute -bottom-px -left-px h-px w-6 bg-crimson/70" />
            <span className="absolute -bottom-px -right-px h-6 w-px bg-crimson/70" />
            <span className="absolute -bottom-px -right-px h-px w-6 bg-crimson/70" />
          </div>
        </div>

        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="label text-smoke-dim">
            Same supplied artwork, carried into the dark.
          </p>
          {!reduced && (
            <button
              type="button"
              onClick={replay}
              className="link-underline label inline-flex items-center gap-2 text-smoke transition-colors hover:text-crimson"
              data-cursor-label="Replay"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay the cut
            </button>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
