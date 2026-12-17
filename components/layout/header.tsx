"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { nav, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/ui/logo";
import { Magnetic } from "@/components/ui/magnetic";

export function Header({ portal }: { portal?: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);

      if (y > 160 && y > last + 8) setHidden(true);
      else if (y < last - 8 || y < 96) setHidden(false);

      last = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[80] transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div
          className={cn(
            "shell-wide flex items-center justify-between gap-6 py-4 transition-colors duration-500 md:py-5",
            scrolled
              ? "bg-ink shadow-[0_1px_0_rgba(244,239,231,0.08)]"
              : "bg-transparent",
          )}
        >
          <a
            href="#top"
            className="group flex shrink-0 items-center gap-3"
            aria-label="Media Guild — back to top"
          >
            <Logo className="h-8 w-auto transition-opacity duration-300 group-hover:opacity-70 md:h-9" />
            <span className="hidden flex-col gap-1 font-mono text-[9px] uppercase leading-none tracking-[0.18em] sm:flex">
              <span className="text-bone">Media Guild</span>
              <span className="text-smoke-dim">SIET / Coimbatore</span>
            </span>
          </a>

          <nav
            className="hidden items-center gap-4 xl:flex 2xl:gap-6"
            aria-label="Chapters"
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="group flex items-baseline gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-smoke transition-colors duration-300 hover:text-bone"
              >
                <span className="text-[8px] text-crimson/80">{item.number}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {portal}
            <Magnetic className="hidden md:inline-flex">
              <a
                href="#credits"
                className="label group inline-flex items-center gap-2 border border-bone/20 px-4 py-2.5 text-bone transition-colors duration-300 hover:border-crimson hover:bg-crimson hover:text-bone"
              >
                Collaborate
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 border border-bone/20 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:border-crimson xl:hidden"
              aria-expanded={open}
              aria-controls="chapter-menu"
            >
              <Menu className="h-4 w-4" />
              Index
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="chapter-menu"
            className="fixed inset-0 z-[95] flex flex-col bg-ink"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0 0)" }}
            exit={{ clipPath: "inset(0 0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="shell-wide flex items-center justify-between py-5">
              <Logo className="h-9 w-auto" />
              <button
                type="button"
                onClick={close}
                className="flex items-center gap-2 border border-bone/20 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:border-crimson"
                aria-label="Close chapter menu"
              >
                Close
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="shell flex flex-1 flex-col justify-center">
              <p className="label mb-8 text-crimson">Chapter index</p>
              <nav aria-label="All chapters">
                {nav.map((item, index) => (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={close}
                    className="group flex items-baseline gap-4 border-b border-bone/10 py-3 md:gap-8 md:py-4"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.12 + index * 0.06,
                      duration: 0.7,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <span className="w-8 font-mono text-[10px] text-crimson md:text-xs">
                      {item.number}
                    </span>
                    <span className="display flex-1 text-[clamp(2.2rem,7vw,5.5rem)] leading-none text-bone transition-colors group-hover:text-crimson">
                      {item.label}
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-smoke transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-crimson" />
                  </motion.a>
                ))}
              </nav>
            </div>

            <div className="shell-wide flex flex-wrap items-end justify-between gap-6 border-t border-bone/10 py-6">
              <div className="label max-w-[38ch] leading-relaxed">
                {site.address.line1}
                <br />
                {site.address.line2}
                <br />
                {site.address.line3}
              </div>
              <div className="flex items-center gap-6">
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="label link-underline hover:text-crimson"
                >
                  Instagram
                </a>
                <a
                  href={site.social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="label link-underline hover:text-crimson"
                >
                  YouTube
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
