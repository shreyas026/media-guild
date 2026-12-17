import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { nizhalpadavi } from "@/content/nizhalpadavi";
import { fieldNotes } from "@/content/events";
import { Reveal } from "@/components/ui/reveal";
import { EditionExplorer } from "./edition-explorer";

const current = nizhalpadavi.editions.find(
  (edition) => edition.year === nizhalpadavi.currentEdition,
);

export function Nizhalpadavi() {
  return (
    <section
      id="nizhalpadavi"
      className="chapter relative overflow-hidden bg-ink"
    >
      <div className="absolute inset-0">
        <Image
          src="/media/nizhalpadavi/auditorium.jpg"
          alt="Rows of empty cinema seats in a dark auditorium."
          fill
          sizes="100vw"
          className="object-cover object-center opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/90 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_35%,rgba(204,52,51,0.12),transparent_65%)]" />
      </div>

      <div className="shell relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="label flex items-center gap-5">
                <span className="text-crimson">04</span>
                <span>Flagship / National level</span>
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <h2 className="display mt-8 text-[clamp(3.4rem,9.5vw,9.5rem)] leading-[0.82] text-bone">
                Nizhal
                <br />
                <span className="text-stroke">Padavi</span>
                <span className="text-crimson">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="editorial mt-6 text-[clamp(1.8rem,3.6vw,2.8rem)] leading-none text-crimson">
                From shadow to spotlight.
              </p>
              <p className="mt-6 max-w-[46ch] text-sm leading-relaxed text-smoke md:text-base">
                Media Guild&apos;s national-level short film festival, held
                inside KALAM at SIET. Students arrive with shadows. The screen
                gives them a body. Since 2019, the festival has grown into a
                room where the country&apos;s short films meet a jury, an
                audience, and a stage.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-bone/15 pt-6 md:grid-cols-4">
                <div>
                  <dt className="label">2026 edition</dt>
                  <dd className="mt-2 text-sm text-bone">28 Feb 2026</dd>
                </div>
                <div>
                  <dt className="label">Venue</dt>
                  <dd className="mt-2 text-sm text-bone">SIET Auditorium</dd>
                </div>
                <div>
                  <dt className="label">Prize pool</dt>
                  <dd className="mt-2 text-sm text-bone">Up to ₹40,000</dd>
                </div>
                <div>
                  <dt className="label">Screened</dt>
                  <dd className="mt-2 text-sm text-bone">Top 8 films</dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/nizhalpadavi"
                  className="group inline-flex items-center gap-3 bg-crimson px-5 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:bg-bone hover:text-ink"
                  data-cursor-label="Archive"
                >
                  Enter the archive
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={current?.source?.[0]?.href ?? "/nizhalpadavi"}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline label text-bone hover:text-crimson"
                >
                  Official 2026 announcement
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.1}>
              <EditionExplorer editions={nizhalpadavi.editions} />
            </Reveal>
          </div>
        </div>

        <div className="mt-20 border-t border-bone/15 pt-8 md:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-crimson">Field notes</p>
              <h3 className="display mt-3 text-[clamp(2rem,4vw,3.6rem)] leading-none text-bone">
                Around the fest
              </h3>
            </div>
            <p className="label max-w-[26ch] text-right leading-relaxed text-smoke-dim">
              Verified moments from the Guild&apos;s public posts, 2025—2026.
            </p>
          </div>

          <div className="mt-8 grid gap-x-12 md:grid-cols-2">
            {fieldNotes.map((note) => (
              <a
                key={`${note.year}-${note.title}`}
                href={note.href}
                target="_blank"
                rel="noreferrer"
                className="group grid grid-cols-[3.2rem_1fr_auto] items-start gap-4 border-t border-bone/10 py-5"
                data-cursor-label="Open"
              >
                <span className="label pt-1 text-crimson">{note.year}</span>
                <div>
                  <p className="text-sm text-bone transition-colors group-hover:text-crimson md:text-base">
                    {note.title}
                  </p>
                  <p className="label mt-1 text-smoke-dim">{note.tag}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-smoke-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
