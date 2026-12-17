import { ArrowUpRight } from "lucide-react";
import { site, nav } from "@/content/site";
import { Logo } from "@/components/ui/logo";
import { Magnetic } from "@/components/ui/magnetic";

export function Credits() {
  return (
    <>
      <section
        id="credits"
        className="relative overflow-hidden bg-crimson text-ink"
      >
        <div className="shell py-[var(--chapter-pad)]">
          <div className="flex items-center justify-between gap-6 border-b border-ink/20 pb-5">
            <p className="label text-ink/60">08 / End credits</p>
            <p className="label text-ink/60">Coimbatore, India</p>
          </div>

          <h2 className="display mt-10 text-[clamp(3.6rem,12vw,12rem)] leading-[0.8]">
            Bring us
            <br />
            a story<span className="text-bone">.</span>
          </h2>

          <div className="mt-12 grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="editorial text-[clamp(1.7rem,3vw,2.6rem)] leading-none">
                The room is open.
              </p>
              <p className="mt-5 max-w-[42ch] text-sm leading-relaxed text-ink/70 md:text-base">
                A photograph, a film, an edit, a poster, a stage, a story worth
                pointing a camera at. If you are a student at SIET — or a
                filmmaker passing through Coimbatore — start with a message.
              </p>
              <p className="label mt-6 text-ink/50">
                Instagram DM is the fastest way to reach the Guild.
              </p>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <Magnetic className="w-full">
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between gap-6 border-y border-ink/30 py-6"
                  data-cursor-label="DM us"
                >
                  <div>
                    <p className="label text-ink/50">DM the Guild</p>
                    <p className="display mt-2 text-[clamp(2rem,4vw,3.6rem)] leading-none">
                      @media.guild_
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/30 transition-colors duration-300 group-hover:bg-ink group-hover:text-bone">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="mt-16 grid gap-8 border-t border-ink/20 pt-6 md:grid-cols-3">
            <div>
              <p className="label text-ink/45">Instagram</p>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="link-underline mt-2 text-sm text-ink hover:text-bone"
              >
                @media.guild_
              </a>
            </div>
            <div>
              <p className="label text-ink/45">YouTube</p>
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="link-underline mt-2 text-sm text-ink hover:text-bone"
              >
                Media Guild archive
              </a>
            </div>
            <div>
              <p className="label text-ink/45">Find us</p>
              <address className="mt-2 text-sm not-italic leading-relaxed text-ink/80">
                {site.address.line1}
                <br />
                {site.address.line2}
                <br />
                {site.address.line3}
              </address>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-ink">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Logo variant="lockup" className="w-40 md:w-48" />
              <p className="mt-6 max-w-[34ch] text-sm leading-relaxed text-smoke">
                The official media collective of Sri Shakthi Institute of
                Engineering and Technology, Coimbatore.
              </p>
              <p className="label mt-6 text-smoke-dim">
                A student production / 2026
              </p>
            </div>

            <div className="lg:col-span-3">
              <p className="label text-crimson">Chapters</p>
              <nav className="mt-4 flex flex-col gap-2" aria-label="Footer">
                {nav.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="group flex items-baseline gap-2 text-sm text-smoke transition-colors hover:text-bone"
                  >
                    <span className="font-mono text-[9px] text-crimson/70">
                      {item.number}
                    </span>
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="lg:col-span-3">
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
                  href={site.social.instagramLegacy}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-bone"
                >
                  Instagram — @media.guild (OG)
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
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-bone/10 pt-6 md:flex-row md:items-start md:justify-between">
            <p className="label text-smoke-dim">
              © {site.year} Media Guild, SIET
            </p>
            <p className="label max-w-[56ch] leading-relaxed text-smoke-dim">
              Some imagery is visual art direction, not event documentation.
              Event facts link to their public sources.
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
