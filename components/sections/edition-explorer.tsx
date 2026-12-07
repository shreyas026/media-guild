"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { Edition } from "@/content/nizhalpadavi";
import { cn } from "@/lib/cn";

type EditionExplorerProps = {
  editions: Edition[];
  initialYear?: number;
};

export function EditionExplorer({
  editions,
  initialYear = 2026,
}: EditionExplorerProps) {
  const [year, setYear] = useState(initialYear);
  const edition =
    editions.find((item) => item.year === year) ??
    editions[editions.length - 1];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <p className="label text-crimson">The editions</p>
        <p className="label text-smoke-dim">Select a year</p>
      </div>

      <div
        className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Nizhalpadavi editions"
      >
        {editions.map((item) => {
          const isActive = item.year === edition.year;
          const missing = item.status === "unrecorded";
          return (
            <button
              key={item.year}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setYear(item.year)}
              className={cn(
                "shrink-0 border px-3 py-2 font-mono text-[10px] tracking-[0.12em] transition-colors duration-300",
                isActive
                  ? "border-crimson bg-crimson text-bone"
                  : missing
                    ? "border-bone/10 text-smoke-dim hover:border-bone/25"
                    : "border-bone/20 text-smoke hover:border-bone/50 hover:text-bone",
              )}
            >
              {item.year}
            </button>
          );
        })}
      </div>

      <div className="relative border border-bone/20 bg-bone text-ink">
        <div className="flex items-center justify-between border-b border-ink/15 px-5 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/55">
            Admit one
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            MG / SIET
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={edition.year}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="px-5 pb-5 pt-5 md:px-7 md:pb-7 md:pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-crimson">
                  Nizhalpadavi
                </p>
                <span className="display text-[clamp(2.6rem,6vw,4.6rem)] leading-none">
                  {edition.year}
                </span>
              </div>

              {edition.status === "documented" ? (
                <>
                  <p className="display mt-4 text-[clamp(2rem,4.2vw,3.4rem)] leading-[0.9]">
                    {edition.date ?? "Edition documented"}
                  </p>
                  <p className="mt-2 text-sm text-ink/65">
                    {edition.theme
                      ? `“${edition.theme}” — ${edition.venue}`
                      : edition.venue ?? edition.format}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-ink/15 pt-5">
                    <Detail label="Format" value={edition.format} />
                    <Detail label="Venue" value={edition.venue} />
                    <Detail label="Entry" value={edition.entry ?? "—"} />
                    <Detail label="Prize" value={edition.prize ?? "—"} />
                    <Detail label="Duration" value={edition.duration ?? "—"} />
                    <Detail
                      label="Categories"
                      value={
                        edition.categories?.length
                          ? `${edition.categories.length} awards`
                          : "—"
                      }
                    />
                  </div>

                  {edition.jury?.length ? (
                    <p className="mt-5 border-t border-ink/15 pt-4 text-xs leading-relaxed text-ink/70">
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-crimson">
                        Jury /{" "}
                      </span>
                      {edition.jury.join(" · ")}
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="py-6">
                  <p className="display text-[clamp(2.4rem,5vw,4rem)] leading-none text-ink/30">
                    Reel missing
                  </p>
                  <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-ink/60">
                    No public record of this edition was found. We have left the
                    frame empty rather than invent one.
                  </p>
                </div>
              )}
            </div>

            <div className="relative border-t border-dashed border-ink/25 px-5 py-4 md:px-7">
              <span className="absolute -left-[7px] -top-[7px] h-3 w-3 rounded-full bg-ink" />
              <span className="absolute -right-[7px] -top-[7px] h-3 w-3 rounded-full bg-ink" />
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-end gap-[2px]" aria-hidden>
                  {[3, 5, 2, 6, 3, 4, 2, 7, 3, 5, 2, 4, 6, 2, 3, 5, 2, 4].map(
                    (height, index) => (
                      <span
                        key={index}
                        className="block w-[2px] bg-ink/70"
                        style={{ height: `${height * 2}px` }}
                      />
                    ),
                  )}
                </div>
                {edition.source?.[0] ? (
                  <a
                    href={edition.source[0].href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/60 transition-colors hover:text-crimson"
                  >
                    Source
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/40">
                    Archive
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/45">
        {label}
      </p>
      <p className="mt-1 text-xs leading-snug text-ink/80">{value ?? "—"}</p>
    </div>
  );
}
