import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { Logo } from "@/components/ui/logo";
import { Magnetic } from "@/components/ui/magnetic";

export function Entries() {
  return (
    <>
      <section
        id="entries"
        className="relative scroll-mt-20 overflow-hidden bg-crimson text-ink"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-7 border-b border-ink/20" aria-hidden>
          {Array.from({ length: 46 }).map((_, index) => (
            <span
              key={index}
              className="absolute top-2.5 h-2.5 w-2.5 rounded-[1px] bg-ink/15"
              style={{ left: `${(index / 46) * 100 + 0.6}%` }}
            />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-7 border-t border-ink/20" aria-hidden>
          {Array.from({ length: 46 }).map((_, index) => (
            <span
              key={index}
              className="absolute bottom-2.5 h-2.5 w-2.5 rounded-[1px] bg-ink/15"
              style={{ left: `${(index / 46) * 100 + 0.6}%` }}
            />
          ))}
        </div>

        <span
          className="display pointer-events-none absolute -right-[3vw] top-1/2 hidden -translate-y-1/2 text-[24vw] leading-none text-ink/10 lg:block"
          aria-hidden
        >
          2027
        </span>

        <div className="shell relative py-[var(--chapter-pad)]">
          <p className="label flex items-center gap-4 text-ink/60">
            <span>04</span>
            <span>Next edition</span>
          </p>

          <div className="mt-8 grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <h2 className="display text-[clamp(3.2rem,9vw,9rem)] leading-[0.88]">
                No date
                <br />
                yet
              </h2>
              <p className="editorial mt-6 text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
                Be early anyway.
              </p>
            </div>

            <div className="lg:col-span-5">
              <p className="max-w-[44ch] text-sm leading-relaxed text-ink/75 md:text-base">
                The next Nizhalpadavi has not been announced. When the call for
                entries opens, the Guild posts it on Instagram first — rules,
                deadline, entry fee and categories included. If you make films,
                keep a cut ready.
              </p>
              <p className="label mt-6 max-w-[40ch] leading-relaxed text-ink/50">
                Nothing on this page is a promise of dates for a future
                edition.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 bg-ink px-6 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:bg-bone hover:text-ink"
                data-cursor-label="Follow"
              >
                Follow @media.guild_
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <a
              href="https://www.instagram.com/p/DUfvxJvkRJT/"
              target="_blank"
              rel="noreferrer"
              className="label link-underline text-ink/70 hover:text-ink"
            >
              Read the 2026 announcement
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-ink">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Logo variant="lockup" className="w-52 md:w-64" />
              <p className="mt-6 max-w-[32ch] text-sm leading-relaxed text-smoke">
                The official media collective of Sri Shakthi Institute of
                Engineering and Technology, Coimbatore.
              </p>
              <p className="label mt-6 text-smoke-dim">
                Nizhalpadavi / Archive 2019—2026
              </p>
            </div>

            <div className="lg:col-span-3">
              <p className="label text-crimson">This page</p>
              <nav className="mt-4 flex flex-col gap-2 text-sm text-smoke" aria-label="Archive sections">
                <a href="#name" className="transition-colors hover:text-bone">
                  The name
                </a>
                <a href="#archive" className="transition-colors hover:text-bone">
                  Every edition
                </a>
                <a href="#evening" className="transition-colors hover:text-bone">
                  The 2026 evening
                </a>
                <a href="#entries" className="transition-colors hover:text-bone">
                  Next edition
                </a>
              </nav>
            </div>

            <div className="lg:col-span-4">
              <p className="label text-crimson">Elsewhere</p>
              <div className="mt-4 flex flex-col gap-2 text-sm text-smoke">
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-bone"
                >
                  Instagram — @media.guild_
                </a>
                <a
                  href={site.social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-bone"
                >
                  YouTube archive
                </a>
                <a
                  href={site.social.college}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-bone"
                >
                  siet.ac.in
                </a>
                <Link href="/" className="transition-colors hover:text-bone">
                  The Guild — home
                </Link>
              </div>

              <address className="label mt-6 not-italic leading-relaxed text-smoke-dim">
                {site.address.line1}
                <br />
                {site.address.line2}
                <br />
                {site.address.line3}
              </address>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-bone/10 pt-6 md:flex-row md:items-start md:justify-between">
            <p className="label text-smoke-dim">
              © {site.year} Media Guild, SIET
            </p>
            <p className="label max-w-[62ch] leading-relaxed text-smoke-dim">
              Edition facts link to public listings and the Guild&rsquo;s own
              posts. Imagery is licensed stock used as visual art direction, not
              event documentation. Unrecorded years are left empty.
            </p>
            <a
              href="#top"
              className="label shrink-0 text-bone transition-colors hover:text-crimson"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
