"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { films } from "@/content/films";

export function ArchiveList() {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div className="flex items-baseline justify-between gap-6 border-b border-bone/15 pb-3">
          <p className="label text-crimson">From the archive</p>
          <p className="label text-smoke-dim">YouTube</p>
        </div>

        {films.map((film, index) => (
          <a
            key={film.title}
            href={film.href}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            className="group grid grid-cols-[2rem_1fr_auto] items-start gap-4 border-b border-bone/10 py-6 md:gap-6 md:py-7"
            data-cursor-label="YouTube"
          >
            <span className="label pt-1 text-crimson">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="display text-[clamp(1.6rem,3.2vw,3.2rem)] leading-[0.9] text-bone transition-colors duration-300 group-hover:text-crimson">
                {film.title}
              </h3>
              <p className="label mt-2">
                {film.year} <span className="text-crimson">/</span> {film.kind}
              </p>
            </div>
            <ArrowUpRight className="mt-1 h-5 w-5 text-smoke transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-crimson" />
          </a>
        ))}
      </div>

      <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden bg-navy">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={films[active].image}
                  alt={films[active].alt}
                  fill
                  sizes="33vw"
                  className="object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
              <p className="label text-bone">{films[active].note}</p>
              <span className="label text-crimson">MG</span>
            </div>
          </div>
          <p className="label mt-3 text-smoke-dim">
            Visual study — not a film still
          </p>
        </div>
      </div>
    </div>
  );
}
