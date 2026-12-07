import { ParallaxImage } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";

export function Name() {
  return (
    <section id="name" className="chapter scroll-mt-20 bg-ink">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="label flex items-center gap-4">
                <span className="text-crimson">01</span>
                <span>The name</span>
              </p>
              <h2 className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95] text-bone">
                A shadow,
                <br />
                given a title.
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="editorial mt-8 text-[clamp(1.6rem,2.8vw,2.3rem)] leading-[1.15] text-crimson">
                Nizhal — shadow.
                <br />
                Padavi — a title, a rank.
              </p>
              <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-smoke md:text-base">
                <p>
                  Put the two words together and the name already carries the
                  festival&rsquo;s whole argument: a shadow can be given a
                  title. A student film does not have to stay a file on a hard
                  drive.
                </p>
                <p>
                  Nizhalpadavi runs inside KALAM, the institute&rsquo;s
                  techno-cultural festival. Our earliest public record of it is
                  2019. Since then it has grown from a campus competition into a
                  national-level contest with a jury, a screening and a stage.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <blockquote className="mt-10 border-l border-crimson pl-5">
                <p className="editorial text-[clamp(1.4rem,2.2vw,1.9rem)] leading-snug text-bone">
                  &ldquo;A film is not finished until it is watched. The room is
                  the final edit.&rdquo;
                </p>
                <footer className="label mt-4 text-smoke-dim">
                  The Guild&rsquo;s working principle
                </footer>
              </blockquote>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <ParallaxImage
                src="/media/texture/reels-negative.jpg"
                alt="Film reels and strips arranged on a pale surface."
                className="aspect-[4/5] w-full"
                sizes="(min-width: 1024px) 50vw, 100vw"
                strength={8}
              />
              <div className="mt-3 flex items-center justify-between gap-4">
                <p className="label text-smoke-dim">
                  Visual study — the material of the medium
                </p>
                <span className="label text-crimson">MG / NZ</span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
