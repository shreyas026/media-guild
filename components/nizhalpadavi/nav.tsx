"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

export function NizhalpadaviNav({ portal }: { portal?: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[80] transition-colors duration-500",
        scrolled
          ? "bg-ink/80 backdrop-blur-xl supports-[backdrop-filter]:bg-ink/55"
          : "bg-transparent",
      )}
    >
      <div className="shell-wide flex items-center justify-between gap-6 py-4 md:py-5">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3"
          aria-label="Media Guild — home"
        >
          <Logo className="h-8 w-auto transition-opacity duration-300 group-hover:opacity-70 md:h-9" />
          <span className="hidden flex-col gap-1 font-mono text-[9px] uppercase leading-none tracking-[0.18em] sm:flex">
            <span className="text-bone">Media Guild</span>
            <span className="text-smoke-dim">Nizhalpadavi / Archive</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Archive sections"
        >
          <a
            href="#archive"
            className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-smoke transition-colors hover:text-bone"
          >
            The editions
          </a>
          <a
            href="#evening"
            className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-smoke transition-colors hover:text-bone"
          >
            The 2026 evening
          </a>
          <a
            href="#entries"
            className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-smoke transition-colors hover:text-bone"
          >
            Next edition
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {portal}
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noreferrer"
            className="label hidden items-center gap-1.5 border border-bone/20 px-3 py-2.5 text-bone transition-colors hover:border-crimson sm:inline-flex"
          >
            Instagram
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/"
            className="group inline-flex items-center gap-2 border border-bone/20 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone transition-colors hover:border-crimson hover:bg-crimson"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">The Guild</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </div>
      </div>

      <div className="h-px w-full bg-bone/10" aria-hidden>
        <div
          ref={bar}
          className="h-full w-full origin-left scale-x-0 bg-crimson"
        />
      </div>
    </header>
  );
}
