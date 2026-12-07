import { ArrowUpRight } from "lucide-react";
import type { Edition } from "@/content/nizhalpadavi";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

type ArchiveProps = {
  editions: Edition[];
};

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;

  return (
    <div className="border-t border-bone/10 pt-3">
      <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
        {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-snug text-bone">{value}</dd>
    </div>
  );
}

function GapFrame({ edition }: { edition: Edition }) {
  return (
    <Reveal>
      <article className="relative grid gap-8 border-t border-bone/12 py-10 md:grid-cols-12 md:gap-6 md:py-14">
        <div className="md:col-span-3">
          <p className="label text-crimson">Edition</p>
          <p className="display mt-2 text-[clamp(3.4rem,7vw,6.5rem)] leading-none text-bone/25">
            {edition.year}
          </p>
        </div>

        <div className="md:col-span-9">
          <div className="relative overflow-hidden border border-dashed border-bone/25 bg-ink-deep/60 px-5 py-8 md:px-8 md:py-10">
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 3px, #F4EFE7 3px, #F4EFE7 4px)",
              }}
              aria-hidden
            />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="label text-crimson">Archive gap</p>
                <p className="display mt-3 text-[clamp(2.6rem,6vw,5rem)] leading-[0.84] text-bone/35">
                  Reel
                  <br />
                  missing
                </p>
              </div>
              <div className="max-w-[38ch]">
                <p className="text-sm leading-relaxed text-smoke">
                  No public record of an edition was found. No dates, no jury,
                  no winners — so nothing is listed. The frame stays empty
                  rather than being filled with an invention.
                </p>
              </div>
            </div>

            <dl className="relative mt-8 grid grid-cols-3 gap-4 border-t border-dashed border-bone/20 pt-4">
              {["Date", "Jury", "Winners"].map((field) => (
                <div key={field}>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
                    {field}
                  </dt>
                  <dd className="mt-1.5 text-sm text-bone/25">—</dd>
                </div>
              ))}
            </dl>

            <span
              className="absolute -right-6 -top-6 h-16 w-16 rotate-45 border border-bone/10"
              aria-hidden
            />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function DocumentedEdition({ edition }: { edition: Edition }) {
  return (
    <Reveal>
      <article
        id={`edition-${edition.year}`}
        className="scroll-mt-28 border-t border-bone/12 py-10 md:py-14"
      >
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-3">
            <div className="flex items-baseline gap-3">
              <p className="label text-crimson">Edition</p>
              {edition.year === 2026 ? (
                <span className="rounded-full border border-crimson/40 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-crimson">
                  Latest
                </span>
              ) : null}
            </div>
            <p className="display mt-2 text-[clamp(3.4rem,7vw,6.5rem)] leading-none text-bone">
              {edition.year}
            </p>
            <p className="label mt-3">{edition.format}</p>
          </div>

          <div className="md:col-span-9">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                {edition.theme ? (
                  <p className="editorial text-[clamp(1.8rem,3.4vw,2.9rem)] leading-none text-crimson">
                    &ldquo;{edition.theme}&rdquo;
                  </p>
                ) : null}

                <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
                  <span className="text-bone">{edition.date}</span>
                  {edition.time ? (
                    <>
                      <span className="text-crimson">/</span>
                      <span>{edition.time}</span>
                    </>
                  ) : null}
                  {edition.venue ? (
                    <>
                      <span className="text-crimson">/</span>
                      <span>{edition.venue}</span>
                    </>
                  ) : null}
                </p>

                {edition.notes?.length ? (
                  <ul className="mt-6 flex flex-col gap-2.5">
                    {edition.notes.map((note) => (
                      <li
                        key={note}
                        className="flex gap-3 text-sm leading-relaxed text-smoke"
                      >
                        <span className="mt-[0.55em] h-px w-4 shrink-0 bg-crimson/60" />
                        {note}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {edition.jury?.length ? (
                  <div className="mt-6 border-t border-bone/10 pt-4">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-crimson">
                      Jury
                    </p>
                    <p className="mt-2 text-sm text-bone">
                      {edition.jury.join(" · ")}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="lg:col-span-5">
                <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
                  <Field label="Entry" value={edition.entry} />
                  <Field label="Prize" value={edition.prize} />
                  <Field label="Duration" value={edition.duration} />
                  <Field
                    label="Awards"
                    value={
                      edition.categories?.length
                        ? `${edition.categories.length} categories`
                        : undefined
                    }
                  />
                </dl>

                {edition.categories?.length ? (
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {edition.categories.map((category) => (
                      <li
                        key={category}
                        className={cn(
                          "border border-bone/15 px-2.5 py-1.5",
                          "font-mono text-[8px] uppercase leading-tight tracking-[0.12em] text-smoke",
                          edition.year === 2026 && "border-crimson/25",
                        )}
                      >
                        {category}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {edition.source?.length ? (
                  <div className="mt-5 flex flex-col gap-2 border-t border-bone/10 pt-4">
                    {edition.source.map((source) => (
                      <a
                        key={source.href}
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-smoke-dim transition-colors hover:text-crimson"
                        data-cursor-label="Source"
                      >
                        {source.label}
                        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Archive({ editions }: ArchiveProps) {
  const documented = editions.filter(
    (edition) => edition.status === "documented",
  ).length;
  const missing = editions.length - documented;

  return (
    <section id="archive" className="scroll-mt-20 border-t border-bone/15">
      <div className="shell-wide pt-[var(--chapter-pad)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label flex items-center gap-4 text-crimson">
              <span>02</span>
              <span className="text-smoke">The archive</span>
            </p>
            <h2 className="display mt-5 text-[clamp(2.6rem,7vw,6rem)] leading-[0.86] text-bone">
              Every edition
              <br />
              we can prove.
            </h2>
          </div>

          <div className="flex gap-8">
            <div>
              <p className="label text-smoke-dim">Documented</p>
              <p className="display mt-2 text-4xl text-bone">
                {String(documented).padStart(2, "0")}
              </p>
            </div>
            <div>
              <p className="label text-smoke-dim">Missing</p>
              <p className="display mt-2 text-4xl text-crimson">
                {String(missing).padStart(2, "0")}
              </p>
            </div>
            <div>
              <p className="label text-smoke-dim">Span</p>
              <p className="display mt-2 text-4xl text-bone">08</p>
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-[58ch] text-sm leading-relaxed text-smoke md:text-base">
          Dates, entry fees and prize amounts below come from public listings
          and the Guild&apos;s own announcements. Where the record stops, the
          archive says so.
        </p>
      </div>

      <div className="shell-wide mt-10 md:mt-14">
        {editions.map((edition) =>
          edition.status === "documented" ? (
            <DocumentedEdition key={edition.year} edition={edition} />
          ) : (
            <GapFrame key={edition.year} edition={edition} />
          ),
        )}
        <div className="hairline" />
      </div>
    </section>
  );
}
