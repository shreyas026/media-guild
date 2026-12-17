import { Download } from "lucide-react";
import { brand } from "@/content/brand";
import { ChapterHeader } from "@/components/ui/chapter-header";
import { Reveal } from "@/components/ui/reveal";
import { MarkEvolution } from "./mark-evolution";

export function Mark() {
  return (
    <section id="mark" className="chapter relative overflow-hidden bg-ink-deep">
      <span
        aria-hidden
        className="display pointer-events-none absolute -right-[7vw] top-16 select-none text-[34vw] leading-none text-bone/[0.025]"
      >
        MG
      </span>

      <div className="shell relative">
        <ChapterHeader
          number="06"
          kicker={brand.kicker}
          title={[
            "One mark.",
            <span key="cuts" className="text-crimson">
              Two cuts.
            </span>,
          ]}
          aside={
            <>
              Colour artwork on paper.
              <br />
              Crimson and bone on the dark screen.
            </>
          }
        />

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <MarkEvolution />
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal>
              <p className="editorial text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.06] text-bone">
                {brand.lead}
              </p>
              <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-smoke md:text-base">
                {brand.body}
              </p>
            </Reveal>

            <dl className="mt-9 border-t border-bone/15">
              {brand.facts.map((fact, index) => (
                <div
                  key={fact.label}
                  className="group grid grid-cols-[2.4rem_1fr] gap-4 border-b border-bone/10 py-4"
                >
                  <dt className="pt-1 font-mono text-[10px] tracking-[0.14em] text-crimson">
                    0{index + 1}
                  </dt>
                  <div>
                    <dt className="label text-bone">{fact.label}</dt>
                    <dd className="mt-2 max-w-[46ch] text-xs leading-relaxed text-smoke-dim transition-colors duration-300 group-hover:text-smoke md:text-sm">
                      {fact.text}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
              {brand.specs.map(([label, value]) => (
                <div key={label}>
                  <p className="label text-smoke-dim">{label}</p>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-bone">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-bone/15 pt-7 md:mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="label text-crimson">Asset shelf</p>
            <p className="label text-smoke-dim">Official source files</p>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {brand.assets.map((asset) => (
              <a
                key={asset.href}
                href={asset.href}
                download={asset.download}
                className="group flex items-start justify-between gap-4 border border-bone/15 p-4 transition-colors duration-300 hover:border-crimson hover:bg-crimson/5"
                data-cursor-label="Download"
              >
                <div>
                  <p className="text-sm text-bone transition-colors group-hover:text-crimson">
                    {asset.label}
                  </p>
                  <p className="label mt-2 text-smoke-dim">
                    {asset.meta} / {asset.size}
                  </p>
                </div>
                <Download className="h-4 w-4 shrink-0 text-smoke-dim transition-all duration-300 group-hover:translate-y-0.5 group-hover:text-crimson" />
              </a>
            ))}
          </div>

          <p className="mt-5 max-w-[74ch] text-xs leading-relaxed text-smoke-dim">
            {brand.note}
          </p>
        </div>
      </div>
    </section>
  );
}
