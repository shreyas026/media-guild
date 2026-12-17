"use client";

import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

const STORAGE_KEY = "mg-intro-played";
const LOCKUP = "/brand/media-guild-lockup-bone.png";
const STRIPS = 7;
const SEQUENCE_END = 4.25;

function formatTimecode(seconds: number) {
  const totalFrames = Math.max(0, Math.floor(seconds * 24));
  const secs = Math.floor(totalFrames / 24);
  const frames = totalFrames % 24;
  const minutes = Math.floor(secs / 60);

  return `00:${String(minutes).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const timecode = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const reduced = usePrefersReducedMotion();
  const [assetReady, setAssetReady] = useState(false);

  useEffect(() => {
    const node = logo.current;

    if (node?.complete && node.naturalWidth > 0) {
      setAssetReady(true);
      return;
    }

    // Never let a slow image hold the title sequence hostage.
    const fallback = window.setTimeout(() => setAssetReady(true), 1200);
    return () => window.clearTimeout(fallback);
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      let seen = false;
      try {
        seen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
      } catch {
        seen = false;
      }

      const replay = new URLSearchParams(window.location.search).has("intro");

      if ((seen && !replay) || reduced) {
        el.style.display = "none";
        document.documentElement.dataset.intro = "seen";
        return;
      }

      document.documentElement.style.overflow = "hidden";
      document.documentElement.dataset.intro = "playing";

      const finish = () => {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          /* storage can be unavailable */
        }
        document.documentElement.dataset.intro = "seen";
        document.documentElement.style.overflow = "";
      };

      // Wait for the official lockup before animating. The HUD is already
      // visible underneath, so the pause reads as a held frame.
      if (!assetReady) {
        gsap.set("[data-intro-hud], [data-intro-frame]", { opacity: 1 });
        return () => {
          document.documentElement.style.overflow = "";
        };
      }

      gsap.set("[data-intro-strip]", {
        yPercent: (index) => (index % 2 === 0 ? 64 : -64),
        opacity: 0,
      });
      gsap.set("[data-intro-lockup]", { opacity: 0 });
      gsap.set("[data-intro-ring]", { opacity: 0, scale: 0.88 });
      gsap.set("[data-intro-sweep]", { opacity: 0, xPercent: -80 });
      gsap.set("[data-intro-line]", { scaleX: 0 });
      gsap.set("[data-intro-sub], [data-intro-tagline]", { opacity: 0, y: 18 });
      gsap.set("[data-intro-hud], [data-intro-frame]", { opacity: 0 });
      gsap.set("[data-intro-progress]", { scaleX: 0 });

      const clock = { value: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      });
      timeline.current = tl;

      if (process.env.NODE_ENV === "development") {
        (window as typeof window & { __introTl?: gsap.core.Timeline })
          .__introTl = tl;
      }

      tl.to(
        "[data-intro-hud]",
        { opacity: 1, duration: 0.65, stagger: 0.06 },
        0,
      )
        .to("[data-intro-frame]", { opacity: 1, duration: 0.7 }, 0.15)
        .to(
          "[data-intro-ring]",
          { opacity: 1, scale: 1, duration: 1.5, ease: "expo.out" },
          0.2,
        )
        .to(
          "[data-intro-strip]",
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: { each: 0.06, from: "center" },
            ease: "expo.out",
          },
          0.45,
        )
        .to("[data-intro-lockup]", { opacity: 1, duration: 0.4 }, 1.15)
        .to(
          "[data-intro-sweep]",
          {
            opacity: 1,
            xPercent: 420,
            duration: 1.15,
            ease: "power2.inOut",
          },
          1,
        )
        .to(
          "[data-intro-line]",
          { scaleX: 1, duration: 0.9, ease: "expo.out" },
          1.15,
        )
        .to(
          "[data-intro-sub]",
          { opacity: 1, y: 0, duration: 0.65 },
          1.45,
        )
        .to(
          "[data-intro-tagline]",
          { opacity: 1, y: 0, duration: 0.8 },
          1.55,
        )
        .to(
          "[data-intro-ring]",
          { rotation: 38, duration: SEQUENCE_END, ease: "none" },
          0,
        )
        .to(
          "[data-intro-progress]",
          { scaleX: 1, duration: 4.2, ease: "none" },
          0,
        )
        .to(
          clock,
          {
            value: SEQUENCE_END,
            duration: SEQUENCE_END,
            ease: "none",
            onUpdate: () => {
              if (timecode.current) {
                timecode.current.textContent = formatTimecode(clock.value);
              }
            },
          },
          0,
        )
        .call(
          () => {
            // Let the hero finish its entrance behind the overlay so the
            // curtain lifts onto a composed frame, not an empty stage.
            document.documentElement.dataset.intro = "revealing";
          },
          undefined,
          1.9,
        )
        .to(
          "[data-intro-hud], [data-intro-frame]",
          { opacity: 0, duration: 0.3 },
          3.1,
        )
        .to(
          "[data-intro-stage], [data-intro-sub], [data-intro-tagline]",
          { y: -26, duration: 0.95, ease: "power2.in" },
          3.3,
        )
        .to(
          el,
          {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.95,
            ease: "expo.inOut",
          },
          3.3,
        );

      return () => {
        tl.kill();
        document.documentElement.style.overflow = "";
        if (document.documentElement.dataset.intro !== "seen") {
          document.documentElement.dataset.intro = "playing";
        }
      };
    },
    { scope: root, dependencies: [reduced, assetReady] },
  );

  const skip = () => {
    if (timeline.current) {
      timeline.current.progress(1);
      return;
    }

    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* storage can be unavailable */
    }
    if (root.current) root.current.style.display = "none";
    document.documentElement.dataset.intro = "seen";
    document.documentElement.style.overflow = "";
  };

  return (
    <div
      ref={root}
      className="intro-root fixed inset-0 z-[100] overflow-hidden bg-ink"
      style={{ clipPath: "inset(0 0 0 0)" }}
      role="dialog"
      aria-label="Media Guild title sequence"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 54% at 50% 47%, rgba(204,52,51,0.14), transparent 70%), radial-gradient(120% 85% at 50% 48%, rgba(22,39,69,0.32), transparent 76%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0 3px, rgba(244,239,231,0.55) 3px 4px)",
        }}
      />

      <div
        data-intro-frame
        aria-hidden
        className="pointer-events-none absolute inset-4 border border-bone/10 opacity-0 md:inset-7"
      >
        <span className="absolute -left-px -top-px h-8 w-px bg-crimson/60" />
        <span className="absolute -left-px -top-px h-px w-8 bg-crimson/60" />
        <span className="absolute -right-px -top-px h-8 w-px bg-crimson/60" />
        <span className="absolute -right-px -top-px h-px w-8 bg-crimson/60" />
        <span className="absolute -bottom-px -left-px h-8 w-px bg-crimson/60" />
        <span className="absolute -bottom-px -left-px h-px w-8 bg-crimson/60" />
        <span className="absolute -bottom-px -right-px h-8 w-px bg-crimson/60" />
        <span className="absolute -bottom-px -right-px h-px w-8 bg-crimson/60" />
      </div>

      <div className="relative flex h-full flex-col px-[var(--gutter)] py-6 md:py-8">
        <header className="flex items-start justify-between gap-4">
          <p
            data-intro-hud
            className="label flex items-center gap-3 text-bone opacity-0"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson" />
            Media Guild / SIET
          </p>
          <p
            data-intro-hud
            className="label hidden text-smoke-dim opacity-0 md:block"
          >
            Title sequence — Reel 01
          </p>
          <p data-intro-hud className="label text-bone opacity-0">
            <span ref={timecode} className="tabular-nums">
              00:00:00:00
            </span>
          </p>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div data-intro-stage className="relative w-[min(72vw,22rem)]">
            <svg
              data-intro-ring
              aria-hidden
              viewBox="0 0 400 400"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[148%] w-[148%] -translate-x-1/2 -translate-y-1/2 overflow-visible text-bone opacity-0"
            >
              <circle
                cx="200"
                cy="200"
                r="166"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.1"
              />
              {Array.from({ length: 60 }).map((_, index) => {
                const angle = (index / 60) * Math.PI * 2;
                const inner = 174;
                const outer = index % 5 === 0 ? 185 : 179;

                return (
                  <line
                    key={index}
                    x1={(200 + Math.cos(angle) * inner).toFixed(2)}
                    y1={(200 + Math.sin(angle) * inner).toFixed(2)}
                    x2={(200 + Math.cos(angle) * outer).toFixed(2)}
                    y2={(200 + Math.sin(angle) * outer).toFixed(2)}
                    stroke="currentColor"
                    strokeOpacity={index % 5 === 0 ? 0.26 : 0.1}
                  />
                );
              })}
              <circle
                cx="200"
                cy="200"
                r="153"
                fill="none"
                stroke="#cc3433"
                strokeOpacity="0.5"
                strokeDasharray="2 11"
              />
            </svg>

            <div className="relative aspect-[1200/1147] w-full overflow-hidden">
              <div aria-hidden className="absolute inset-0 flex">
                {Array.from({ length: STRIPS }).map((_, index) => (
                  <div
                    key={index}
                    data-intro-strip
                    className="relative h-full flex-1 overflow-hidden opacity-0"
                  >
                    <Image
                      src={LOCKUP}
                      alt=""
                      width={1200}
                      height={1147}
                      sizes="(min-width: 768px) 352px, 72vw"
                      className="absolute top-0 w-auto max-w-none select-none"
                      style={{
                        left: `${-index * 100}%`,
                        width: `${STRIPS * 100}%`,
                        height: "auto",
                        maxWidth: "none",
                      }}
                    />
                  </div>
                ))}
              </div>

              <Image
                ref={logo}
                src={LOCKUP}
                alt="Media Guild"
                width={1200}
                height={1147}
                sizes="(min-width: 768px) 352px, 72vw"
                loading="eager"
                data-intro-lockup
                onLoad={() => setAssetReady(true)}
                className="absolute inset-0 h-full w-full select-none object-contain opacity-0"
              />

              <span
                data-intro-sweep
                aria-hidden
                className="pointer-events-none absolute inset-y-[-12%] left-[-24%] w-[16%] rotate-12 bg-gradient-to-r from-transparent via-bone/20 to-transparent opacity-0 blur-md mix-blend-screen"
              />
            </div>

            <div
              data-intro-line
              aria-hidden
              className="mt-8 h-px w-full origin-left scale-x-0 bg-crimson/70"
            />
          </div>

          <div className="mt-8 flex flex-col items-center text-center">
            <p data-intro-sub className="label text-crimson opacity-0">
              The official media collective of SIET
            </p>
            <p
              data-intro-tagline
              className="editorial mt-3 text-[clamp(1.5rem,3.4vw,2.4rem)] leading-none text-bone opacity-0"
            >
              The story behind the story.
            </p>
          </div>
        </div>

        <footer className="flex items-end justify-between gap-6">
          <p
            data-intro-hud
            className="label max-w-[28rem] leading-relaxed opacity-0"
          >
            <span className="hidden xl:inline">
              Sri Shakthi Institute of Engineering and Technology
              <br />
              Coimbatore / 2026
            </span>
            <span className="xl:hidden">Coimbatore / 2026</span>
          </p>
          <p
            data-intro-hud
            className="label hidden text-smoke-dim opacity-0 sm:block"
          >
            Seven streams / one guild
          </p>
          <button
            type="button"
            onClick={skip}
            className="link-underline label shrink-0 text-bone transition-colors hover:text-crimson"
            data-cursor-label="Skip"
          >
            Skip intro
            <ArrowDownRight className="h-3.5 w-3.5" />
          </button>
        </footer>

        <div aria-hidden className="mt-4 h-px w-full bg-bone/15">
          <div
            data-intro-progress
            className="h-full w-full origin-left scale-x-0 bg-crimson"
          />
        </div>
      </div>
    </div>
  );
}
