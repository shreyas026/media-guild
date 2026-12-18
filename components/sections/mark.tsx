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
      </div>
    </section>
  );
}
