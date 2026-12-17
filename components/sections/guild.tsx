import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { ChapterHeader } from "@/components/ui/chapter-header";
import { ParallaxImage } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { Marquee } from "@/components/ui/marquee";

const facts = [
  { value: "2018", label: "Channel live" },
  { value: "07", label: "Official domains" },
  { value: "01", label: "National festival" },
];

const disciplines = [
  "Photography",
  "Videography",
  "Video Editing",
  "Hosting",
  "Direction",
  "VFX & Motion Graphics",
  "Graphic Design",
];

export function Guild() {
  return (
    <section id="guild" className="chapter relative bg-ink">
      <div className="shell">
        <ChapterHeader
          number="01"
          kicker="Who is behind the frame"
          title={[
            "We point the camera",
            "at what everyone",
            "else walks past.",
          ]}
          aside={
            <>
              The official media collective of
              <br />
              Sri Shakthi Institute of Engineering
              <br />
              and Technology, Coimbatore.
            </>
          }
        />

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-5">
            <ParallaxImage
              src="/media/hero/seats-rows.jpg"
              alt="Rows of empty red cinema seats fading into darkness."
              className="aspect-[5/4] w-full"
              sizes="(min-width: 1024px) 42vw, 100vw"
            />
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="label text-smoke-dim">
                Visual study — the room before the screening
              </p>
              <span className="label text-crimson">MG / 01</span>
            </div>
          </Reveal>

          <div className="flex flex-col justify-between lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="editorial text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.15] text-bone">
                We are a room full of people learning to see — and then learning
                how to make other people see it too.
              </p>
              <div className="mt-8 grid gap-5 text-sm leading-relaxed text-smoke md:grid-cols-2 md:text-base">
                <p>
                  Media Guild is the student media collective of Sri Shakthi
                  Institute of Engineering and Technology, Coimbatore. Across
                  seven official domains, we shoot the stills and footage, cut
                  the films, host the evenings, direct the stories, design the
                  posters and build the frames between.
                </p>
                <p>
                  We also host{" "}
                  <a
                    href="#nizhalpadavi"
                    className="text-bone underline decoration-crimson decoration-1 underline-offset-4 transition-colors hover:text-crimson"
                  >
                    Nizhalpadavi
                  </a>
                  , a national-level short film festival inside KALAM. Students
                  arrive with shadows. The screen gives them a body.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-bone/15 pt-6">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="label">{fact.label}</dt>
                    <dd className="display mt-3 text-[clamp(2rem,4vw,3.6rem)] text-bone">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline label text-bone hover:text-crimson"
                >
                  @media.guild_
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <span className="label text-smoke-dim">
                  Est. on YouTube, 25 June 2018
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      <div className="mt-16 border-y border-bone/15 py-4 md:mt-24">
        <Marquee items={disciplines} />
      </div>
    </section>
  );
}
