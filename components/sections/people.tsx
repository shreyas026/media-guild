import { ChapterHeader } from "@/components/ui/chapter-header";
import { Reveal } from "@/components/ui/reveal";
import { CrewGrid } from "./crew-grid";
import { PeopleShowcase } from "./people-showcase";

export function People() {
  return (
    <section id="people" className="chapter relative bg-ink">
      <div className="shell">
        <ChapterHeader
          number="05"
          kicker="Seven kinds of attention"
          title={[
            "The room",
            <span key="people" className="text-crimson">
              is people.
            </span>,
          ]}
          aside={
            <>
              A crew is not a list of job titles.
              <br />
              It is seven ways of seeing, in one room.
            </>
          }
        />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="editorial text-[clamp(1.8rem,3.2vw,2.8rem)] leading-[1.08] text-bone">
              A film is never made by one person. It is made by a room where
              each person owns a different kind of attention.
            </p>
          </Reveal>

          <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.08}>
            <p className="text-sm leading-relaxed text-smoke md:text-base">
              The seats stay the same. The people in them change every year.
              That is the point of a guild — the work gets passed on, and the
              room keeps its memory.
            </p>
            <p className="label mt-6 text-smoke-dim">
              2026 roster · 241 people across seven domains
            </p>
          </Reveal>
        </div>

        <PeopleShowcase />

        <div className="mt-16 md:mt-24">
          <CrewGrid />
        </div>
      </div>
    </section>
  );
}
