import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const cycle = [
  {
    index: "01",
    label: "Call for entries",
    detail:
      "Open call for short films, national level. Completed films submitted by their rights holders.",
  },
  {
    index: "02",
    label: "24 Feb 2026 — 8:00 PM",
    detail: "Submissions close. Late entries are not screened.",
  },
  {
    index: "03",
    label: "Jury selection",
    detail:
      "The jury watches every eligible film and selects the top eight for the evening.",
  },
  {
    index: "04",
    label: "28 Feb 2026 — 12:00 PM",
    detail:
      "The selected films are screened at the SIET Auditorium, followed by the awards.",
  },
];

const categories = [
  "Best Film",
  "Best Director",
  "Best Actor",
  "Best Writer",
  "Best Editor",
  "Best DOP",
  "Best Music",
];

const juryHref = "https://www.instagram.com/p/DVDIeo8Eupe/";

export function Evening() {
  return (
    <section
      id="evening"
      className="relative scroll-mt-20 overflow-hidden border-t border-bone/15 bg-ink-deep"
    >
      <div className="shell-wide py-[var(--chapter-pad)]">
        <Reveal>
          <p className="label flex items-center gap-4">
            <span className="text-crimson">03</span>
            <span>The 2026 evening</span>
          </p>
        </Reveal>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <Reveal>
              <h2 className="display text-[clamp(2.8rem,6.6vw,6.4rem)] leading-[0.9] text-bone">
                One afternoon.
                <br />
                <span className="text-stroke">Eight films.</span>
                <br />
                Seven awards.
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="mt-7 max-w-[48ch] text-sm leading-relaxed text-smoke md:text-base">
                The 2026 edition ran under the theme{" "}
                <span className="text-bone">
                  &ldquo;From Shadows to Spotlight&rdquo;
                </span>
                . Entries closed on 24 February. The jury chose eight films to
                screen at the SIET Auditorium on 28 February, and the awards
                followed the screenings.
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-bone/15 pt-6">
                <div>
                  <dt className="label">Entry</dt>
                  <dd className="mt-2 text-sm text-bone">₹800 registration</dd>
                </div>
                <div>
                  <dt className="label">Runtime</dt>
                  <dd className="mt-2 text-sm text-bone">30 minutes max</dd>
                </div>
                <div>
                  <dt className="label">Screened</dt>
                  <dd className="mt-2 text-sm text-bone">Top 8 films</dd>
                </div>
                <div>
                  <dt className="label">Prizes</dt>
                  <dd className="mt-2 text-sm text-bone">Up to ₹40,000</dd>
                </div>
              </dl>
            </Reveal>

            <Reveal delay={0.12}>
              <a
                href={juryHref}
                target="_blank"
                rel="noreferrer"
                className="group mt-8 flex items-center justify-between gap-6 border border-bone/20 px-5 py-5 transition-colors hover:border-crimson"
                data-cursor-label="Jury"
              >
                <div>
                  <p className="label text-crimson">Jury / 2026</p>
                  <p className="mt-2 text-base text-bone">
                    Kalaiarasan Thangavel
                  </p>
                  <p className="label mt-1 text-smoke-dim">
                    Director — Aan Paavam Pollathathu
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bone/20 text-bone transition-colors group-hover:border-crimson group-hover:bg-crimson">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <p className="label text-smoke-dim">The cycle</p>
            </Reveal>
            <ol className="mt-4">
              {cycle.map((step, index) => (
                <Reveal key={step.index} delay={index * 0.05}>
                  <li className="group grid grid-cols-[2.4rem_1fr] gap-4 border-t border-bone/10 py-5">
                    <span className="pt-0.5 font-mono text-[10px] tracking-[0.14em] text-crimson">
                      {step.index}
                    </span>
                    <div>
                      <p className="text-sm text-bone md:text-base">
                        {step.label}
                      </p>
                      <p className="mt-1.5 max-w-[42ch] text-xs leading-relaxed text-smoke">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-20 border-t border-bone/15 pt-8 md:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="display text-[clamp(2rem,4vw,3.6rem)] leading-none text-bone">
              The categories
            </h3>
            <p className="label text-smoke-dim">Awarded at the 2026 edition</p>
          </div>

          <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
            {categories.map((category, index) => (
              <li
                key={category}
                className="group flex items-baseline gap-5 border-t border-bone/10 py-4"
              >
                <span className="font-mono text-[10px] text-crimson/70">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg text-smoke transition-colors duration-300 group-hover:text-bone md:text-xl">
                  {category}
                </span>
                <span className="ml-auto h-px w-6 bg-bone/15 transition-all duration-500 group-hover:w-12 group-hover:bg-crimson" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
