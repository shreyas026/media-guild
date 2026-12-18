"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { getRoster } from "@/content/roster";
import { site } from "@/content/site";
import { seats } from "@/content/team";
import { gsap } from "@/lib/gsap";
import {
  buildRosterGroups,
  getRosterCounts,
  hasUnconfirmedYear,
  normaliseQuery,
  tierLabels,
  yearLabels,
  type RosterMember,
} from "@/lib/roster";

const EMPTY_ROSTER: RosterMember[] = [];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = normaliseQuery(query);
  if (!needle) return <>{text}</>;

  const parts = text.split(
    new RegExp(`(${escapeRegExp(needle)})`, "ig"),
  );

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === needle ? (
          <mark
            key={index}
            className="bg-crimson/30 text-bone [box-decoration-break:clone]"
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function DomainRosterDialog({
  slug,
  onClose,
}: {
  slug: string | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const groupId = useId();

  const seat = slug ? seats.find((item) => item.slug === slug) : undefined;
  const members = seat ? getRoster(seat.slug) : EMPTY_ROSTER;
  const counts = useMemo(() => getRosterCounts(members), [members]);
  const { groups, matchCount } = useMemo(
    () => buildRosterGroups(members, deferredQuery),
    [members, deferredQuery],
  );
  const showYearNote = hasUnconfirmedYear(members);
  const needle = normaliseQuery(query);
  const searching = needle.length > 0;

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;

    closingRef.current = true;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const finish = () => {
      closingRef.current = false;
      if (dialog.open) dialog.close();
    };

    if (reduced || !panel || !backdrop) {
      finish();
      return;
    }

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    gsap.killTweensOf([panel, backdrop]);
    gsap.to(backdrop, {
      autoAlpha: 0,
      duration: 0.22,
      ease: "power2.in",
    });
    gsap.to(panel, {
      xPercent: mobile ? 0 : 100,
      yPercent: mobile ? 100 : 0,
      duration: 0.32,
      ease: "power3.in",
      onComplete: finish,
    });
  }, []);

  useEffect(() => {
    if (!slug || !seat) return;
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    lastFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closingRef.current = false;
    dialog.showModal();
    panelRef.current?.focus({ preventScroll: true });

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (panel && backdrop) {
      gsap.killTweensOf([panel, backdrop]);
      if (reduced) {
        gsap.set([panel, backdrop], { clearProps: "all" });
      } else {
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        gsap.fromTo(
          backdrop,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.42, ease: "power2.out" },
        );
        gsap.fromTo(
          panel,
          {
            xPercent: mobile ? 0 : 100,
            yPercent: mobile ? 100 : 0,
          },
          {
            xPercent: 0,
            yPercent: 0,
            duration: 0.62,
            ease: "power4.out",
            clearProps: "transform",
          },
        );
      }
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      if (panel) gsap.killTweensOf(panel);
      if (backdrop) gsap.killTweensOf(backdrop);
      if (dialog.open) dialog.close();
    };
  }, [seat, slug]);

  const handleNativeClose = () => {
    closingRef.current = false;
    setQuery("");
    const previous = lastFocusRef.current;
    lastFocusRef.current = null;
    if (previous && document.contains(previous)) {
      previous.focus({ preventScroll: true });
    }
    onClose();
  };

  const handleDialogKeyDown = (
    event: ReactKeyboardEvent<HTMLDialogElement>,
  ) => {
    if (
      event.key !== "/" ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  let rowIndex = 0;

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent=""
      className="roster-dialog"
      aria-labelledby={seat ? titleId : undefined}
      aria-describedby={seat ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={handleNativeClose}
      onKeyDown={handleDialogKeyDown}
    >
      {seat ? (
        <>
          <div
            ref={backdropRef}
            aria-hidden="true"
            onClick={requestClose}
            className="absolute inset-0 bg-ink-deep/70 backdrop-blur-md"
          />

          <div
            ref={panelRef}
            tabIndex={-1}
            data-lenis-prevent=""
            className="absolute inset-y-0 right-0 flex h-full w-full max-w-[46rem] flex-col overflow-hidden border-l border-bone/10 bg-ink-deep text-bone shadow-[-48px_0_140px_-40px_rgba(0,0,0,0.85)] outline-none"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-40 h-px bg-gradient-to-r from-crimson via-crimson/50 to-transparent"
            />

            <header className="relative z-30 flex shrink-0 items-center justify-between gap-4 border-b border-bone/10 px-5 py-4 md:px-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-crimson shadow-[0_0_14px_rgba(204,52,51,0.75)]"
                />
                <p className="label text-bone">Domain roster</p>
                <span aria-hidden="true" className="text-smoke-dim/40">
                  /
                </span>
                <span className="label text-smoke-dim">
                  Seat {seat.index}
                </span>
              </div>

              <button
                type="button"
                onClick={requestClose}
                aria-label="Close roster"
                className="group/close flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-bone/15 text-bone transition-colors duration-300 hover:border-crimson hover:bg-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-ink-deep"
              >
                <X
                  className="h-4 w-4 transition-transform duration-300 group-hover/close:rotate-90"
                  aria-hidden="true"
                />
              </button>
            </header>

            <div
              data-lenis-prevent=""
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              <section className="relative overflow-hidden px-5 pb-8 pt-8 md:px-8 md:pb-10 md:pt-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-crimson/15 blur-[110px]"
                />
                <span
                  aria-hidden="true"
                  className="display pointer-events-none absolute -right-3 -top-12 select-none text-[clamp(10rem,22vw,16rem)] leading-none text-bone/[0.035]"
                >
                  {seat.index}
                </span>

                <p className="editorial relative text-[1.05rem] leading-snug text-crimson md:text-[1.2rem]">
                  {seat.persona}
                </p>
                <h2
                  id={titleId}
                  className="display relative mt-2 text-[clamp(2.7rem,7vw,4.6rem)] leading-[0.88] text-bone"
                >
                  {seat.role}
                </h2>
                <p
                  id={descriptionId}
                  className="relative mt-4 max-w-[48ch] text-sm leading-relaxed text-smoke md:text-[0.95rem]"
                >
                  {seat.description}
                </p>

                <dl className="relative mt-7 grid max-w-lg grid-cols-2 gap-x-5 gap-y-4 border-t border-bone/10 pt-4 sm:grid-cols-4">
                  <div>
                    <dt className="label flex min-h-[1.75rem] items-start text-[0.6rem] text-smoke-dim">
                      Office bearers
                    </dt>
                    <dd className="display mt-1.5 text-[1.65rem] leading-none text-bone">
                      {String(counts.office).padStart(2, "0")}
                    </dd>
                  </div>
                  <div>
                    <dt className="label flex min-h-[1.75rem] items-start text-[0.6rem] text-smoke-dim">
                      Co-office bearers
                    </dt>
                    <dd className="display mt-1.5 text-[1.65rem] leading-none text-bone">
                      {String(counts.coOffice).padStart(2, "0")}
                    </dd>
                  </div>
                  <div>
                    <dt className="label flex min-h-[1.75rem] items-start text-[0.6rem] text-smoke-dim">
                      Members
                    </dt>
                    <dd className="display mt-1.5 text-[1.65rem] leading-none text-bone">
                      {String(counts.members).padStart(2, "0")}
                    </dd>
                  </div>
                  <div>
                    <dt className="label flex min-h-[1.75rem] items-start text-[0.6rem] text-crimson">
                      On roster
                    </dt>
                    <dd className="display mt-1.5 text-[1.65rem] leading-none text-crimson">
                      {String(counts.total).padStart(2, "0")}
                    </dd>
                  </div>
                </dl>
              </section>

              <div className="sticky top-0 z-20 border-y border-bone/10 bg-ink-deep/95 px-5 py-3.5 backdrop-blur-xl md:px-8">
                <label htmlFor={inputId} className="sr-only">
                  Search the {seat.role} roster
                </label>
                <div className="flex items-center gap-3 border-b border-bone/20 pb-2.5 transition-colors duration-300 focus-within:border-crimson">
                  <Search
                    className="h-4 w-4 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    id={inputId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search name, year or department"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    className="roster-search-input w-full min-w-0 bg-transparent text-sm text-bone outline-none placeholder:text-smoke-dim/75 [&::-webkit-search-cancel-button]:appearance-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-bone/15 text-smoke transition-colors hover:border-crimson hover:text-bone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : null}
                  <p
                    role="status"
                    aria-live="polite"
                    className="sr-only"
                  >
                    Showing {matchCount} of {counts.total} people
                  </p>
                  <span
                    aria-hidden="true"
                    className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] tabular-nums text-smoke-dim sm:block"
                  >
                    {matchCount}/{counts.total}
                  </span>
                </div>
              </div>

              <div className="px-5 pb-12 pt-2 md:px-8">
                {groups.length > 0 ? (
                  groups.map((group) => (
                    <section
                      key={group.key}
                      aria-labelledby={`${groupId}-${group.key}`}
                      className="mt-7 first:mt-4"
                    >
                      <div className="mb-2 flex items-center justify-between gap-4 border-b border-bone/10 pb-3">
                        <h3
                          id={`${groupId}-${group.key}`}
                          className="flex items-center gap-3"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-crimson"
                          />
                          <span className="label text-bone">
                            {group.label}
                          </span>
                        </h3>
                        <span
                          aria-hidden="true"
                          className="font-mono text-[10px] tabular-nums tracking-[0.16em] text-smoke-dim"
                        >
                          {String(group.items.length).padStart(2, "0")}
                        </span>
                      </div>

                      <ul className="divide-y divide-bone/[0.06]">
                        {group.items.map((member) => {
                          const index = rowIndex++;
                          return (
                            <li
                              key={`${group.key}-${member.name}-${member.department}`}
                              className="roster-row group/row grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-3.5 transition-colors duration-300 hover:bg-bone/[0.03] md:grid-cols-[2.25rem_minmax(0,1fr)_auto] md:gap-x-4 md:py-4"
                              style={
                                {
                                  "--row-i": searching ? 0 : index,
                                } as CSSProperties
                              }
                            >
                              <span
                                aria-hidden="true"
                                className="pt-1 font-mono text-[10px] tabular-nums tracking-[0.14em] text-smoke-dim/60 transition-colors duration-300 group-hover/row:text-crimson"
                              >
                                {String(index + 1).padStart(2, "0")}
                              </span>

                              <div className="min-w-0">
                                <p className="font-serif text-[1.08rem] leading-snug text-bone md:text-[1.18rem]">
                                  <Highlight
                                    text={member.name}
                                    query={query}
                                  />
                                </p>
                                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.15em] text-smoke-dim md:text-[10px]">
                                  <span>{yearLabels[member.year]}</span>
                                  <span
                                    aria-hidden="true"
                                    className="text-smoke-dim/40"
                                  >
                                    /
                                  </span>
                                  <span>{member.department}</span>
                                  {member.focus ? (
                                    <>
                                      <span
                                        aria-hidden="true"
                                        className="text-smoke-dim/40"
                                      >
                                        /
                                      </span>
                                      <span className="rounded-sm border border-crimson/35 bg-crimson/10 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-crimson">
                                        {member.focus}
                                      </span>
                                    </>
                                  ) : null}
                                </p>
                              </div>

                              {member.tier !== "member" ? (
                                <span className="col-start-2 inline-flex w-fit items-center rounded-full border border-crimson/35 bg-crimson/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-crimson md:col-start-3 md:self-center">
                                  {tierLabels[member.tier]}
                                </span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))
                ) : (
                  <div className="flex flex-col items-start gap-4 py-12">
                    <p className="editorial text-2xl text-bone">
                      No one by that description.
                    </p>
                    <p className="max-w-[42ch] text-sm leading-relaxed text-smoke-dim">
                      Nothing in the {seat.role} roster matches{" "}
                      <span className="text-bone">
                        &ldquo;{query.trim()}&rdquo;
                      </span>
                      . Try a name, year or department.
                    </p>
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="inline-flex items-center gap-2 border-b border-crimson pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-bone transition-colors hover:text-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
                    >
                      Clear search
                    </button>
                  </div>
                )}

                <footer className="mt-10 border-t border-bone/10 pt-5">
                  <p className="max-w-[54ch] text-xs leading-relaxed text-smoke-dim">
                    Roster as submitted on the 2026 Media Guild data sheet.
                    Spotted an error or a spelling to fix?{" "}
                    <a
                      href={site.social.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-bone underline decoration-crimson/70 underline-offset-4 transition-colors hover:text-crimson focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson"
                    >
                      DM @media.guild_
                      <ArrowUpRight
                        className="h-3 w-3"
                        aria-hidden="true"
                      />
                    </a>
                  </p>
                  {showYearNote ? (
                    <p className="mt-3 max-w-[54ch] text-xs leading-relaxed text-smoke-dim">
                      Some entries list a non-standard year code on the sheet.
                      They are held under &ldquo;Year to confirm&rdquo; instead
                      of guessing a year.
                    </p>
                  ) : null}
                </footer>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
