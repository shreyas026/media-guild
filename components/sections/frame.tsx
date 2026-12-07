import { ChapterHeader } from "@/components/ui/chapter-header";
import { ParallaxImage } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";

const steps = [
  {
    index: "01",
    title: "Scout",
    text: "Find the room, the light and the reason. A location is never just a place.",
  },
  {
    index: "02",
    title: "Board",
    text: "Draw the film before you shoot it. If it does not work on paper, it will not work on set.",
  },
  {
    index: "03",
    title: "Shoot",
    text: "Protect the frame. Protect the story. Everything else can wait until lunch.",
  },
  {
    index: "04",
    title: "Cut",
    text: "Find the rhythm. Lose what you love. Keep what the film needs.",
  },
  {
    index: "05",
    title: "Screen",
    text: "A film is not finished until it is watched. The room is the final edit.",
  },
];

const stills = [
  {
    src: "/media/bts/clapper.jpg",
    alt: "A clapperboard held up against a bright sky.",
    caption: "Clap / the first marker",
    className: "aspect-[3/4]",
    strength: 7,
  },
  {
    src: "/media/work/projector.jpg",
    alt: "A vintage film projector casting a beam through smoke.",
    caption: "Beam / the projector",
    className: "aspect-square lg:mt-12",
    strength: 11,
  },
  {
    src: "/media/bts/music.jpg",
    alt: "A warm music room with guitars and a microphone.",
    caption: "Room / the sound",
    className: "aspect-square",
    strength: 9,
  },
  {
    src: "/media/bts/stage.jpg",
    alt: "Performers silhouetted against a deep red stage curtain.",
    caption: "Stage / the audience",
    className: "aspect-[3/4] lg:mt-12",
    strength: 6,
  },
];

export function Frame() {
  return (
    <section id="frame" className="chapter relative overflow-hidden bg-ink-deep">
      <div className="shell-wide">
        <ChapterHeader
          number="07"
          kicker="How the cut is made"
          title={["Behind", "the frame."]}
          aside={
            <>
              The part nobody sees
              <br />
              is most of the film.
            </>
          }
        />

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-5">
            <ParallaxImage
              src="/media/bts/portrait.jpg"
              alt="A camera stabiliser and lens on a dark background."
              className="aspect-[4/5] w-full"
              sizes="(min-width: 1024px) 42vw, 100vw"
            />
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="label text-smoke-dim">
                Visual study — the tools, not the people
              </p>
              <span className="label text-crimson">MG / 05</span>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="editorial text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.12] text-bone">
                A frame is a decision. The cut is a hundred more.
              </p>
              <p className="mt-6 max-w-[46ch] text-sm leading-relaxed text-smoke md:text-base">
                There is no film without a call sheet, a backup battery, a
                second take and someone willing to hold the reflector for an
                hour. This is the part the audience never sees — and the reason
                the rest of it works.
              </p>
            </Reveal>

            <ol className="mt-10 border-t border-bone/15">
              {steps.map((step) => (
                <li
                  key={step.index}
                  className="group grid grid-cols-[2.5rem_1fr] gap-4 border-b border-bone/10 py-5 md:grid-cols-[3rem_10rem_1fr] md:gap-6"
                >
                  <span className="label pt-1 text-crimson">{step.index}</span>
                  <h3 className="display text-[clamp(1.6rem,2.6vw,2.4rem)] leading-none text-bone transition-colors duration-300 group-hover:text-crimson">
                    {step.title}
                  </h3>
                  <p className="col-span-2 max-w-[44ch] text-xs leading-relaxed text-smoke md:col-span-1 md:text-sm">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-4 md:mt-28 lg:grid-cols-4 lg:gap-5">
          {stills.map((still) => (
            <Reveal key={still.caption}>
              <ParallaxImage
                src={still.src}
                alt={still.alt}
                className={still.className}
                sizes="(min-width: 1024px) 24vw, 45vw"
                strength={still.strength}
              />
              <p className="label mt-3 text-smoke-dim">{still.caption}</p>
            </Reveal>
          ))}
        </div>

        <p className="label mt-8 text-right text-smoke-dim">
          Visual studies — not event documentation
        </p>
      </div>
    </section>
  );
}
