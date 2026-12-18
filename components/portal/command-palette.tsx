"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { PORTAL_ICONS, type NavIconKey } from "./portal-nav";

export type PaletteItem = {
  id: string;
  label: string;
  hint?: string;
  href: string;
  group: string;
  icon: NavIconKey;
  keywords?: string;
};

function normalise(value: string): string {
  return value.toLocaleLowerCase().replace(/\s+/g, " ").trim();
}

export function CommandPaletteTrigger({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("portal:palette-open"))}
      aria-label="Open command palette"
      className={cn(
        "portal-palette-trigger inline-flex items-center gap-2 rounded-xl border border-bone/12 bg-white/[0.03] px-3 py-2 text-xs text-smoke transition duration-300 hover:border-crimson/40 hover:bg-white/[0.06] hover:text-bone",
        className,
      )}
    >
      <Search className="size-3.5 shrink-0 text-crimson" aria-hidden="true" />
      <span className="hidden md:inline">Search or jump to…</span>
      <span className="portal-kbd ml-1 hidden lg:inline-flex">⌘K</span>
    </button>
  );
}

export function CommandPalette({ items }: { items: PaletteItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();

  const openPalette = useCallback(() => {
    setQuery("");
    setActive(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      inputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const onOpen = () => openPalette();
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) closePalette();
        else openPalette();
        return;
      }
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target;
        if (
          target instanceof HTMLElement &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable)
        ) {
          return;
        }
        event.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("portal:palette-open", onOpen);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("portal:palette-open", onOpen);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closePalette, open, openPalette]);

  const filtered = useMemo(() => {
    const tokens = normalise(query).split(" ").filter(Boolean);
    if (tokens.length === 0) return items;
    return items.filter((item) => {
      const haystack = normalise(
        [item.label, item.hint ?? "", item.group, item.keywords ?? ""].join(" "),
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, query]);

  const grouped = useMemo(() => {
    const groups: { label: string; entries: { item: PaletteItem; index: number }[] }[] = [];
    const indexByGroup = new Map<string, number>();
    filtered.forEach((item, index) => {
      let position = indexByGroup.get(item.group);
      if (position === undefined) {
        position = groups.length;
        indexByGroup.set(item.group, position);
        groups.push({ label: item.group, entries: [] });
      }
      groups[position].entries.push({ item, index });
    });
    return groups;
  }, [filtered]);

  const activeItem = filtered[active];

  useEffect(() => {
    if (!open || !activeItem) return;
    document
      .getElementById(`palette-item-${activeItem.id}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeItem, open]);

  const navigate = useCallback(
    (item: PaletteItem) => {
      closePalette();
      router.push(item.href);
    },
    [closePalette, router],
  );

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(filtered.length - 1, current + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(0, current - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(Math.max(0, filtered.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = filtered[active];
      if (item) navigate(item);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="portal-palette"
      aria-label="Command palette"
      onCancel={(event) => {
        event.preventDefault();
        closePalette();
      }}
      onClose={() => {
        if (open) setOpen(false);
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) closePalette();
      }}
    >
      <div className="portal-palette-panel">
        <div className="flex items-center gap-3 border-b border-bone/10 px-4 py-3.5">
          <Search className="size-4 shrink-0 text-crimson" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Search pages, actions and OD requests…"
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-label="Search workspace"
            aria-expanded="true"
            aria-controls="portal-palette-list"
            aria-activedescendant={
              activeItem ? `palette-item-${activeItem.id}` : undefined
            }
            className="portal-palette-input min-w-0 flex-1 bg-transparent text-sm text-bone outline-none placeholder:text-smoke-dim/80"
          />
          <span className="portal-kbd hidden sm:inline-flex">Esc</span>
        </div>

        <div
          id="portal-palette-list"
          role="listbox"
          aria-label="Results"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
        >
          {grouped.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="editorial text-xl text-bone">No matches in the studio.</p>
              <p className="mt-1.5 text-xs text-smoke-dim">
                Try a page name, OD reference, work or student name.
              </p>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.label} className="mb-1.5 last:mb-0">
                <p className="px-3 pb-1.5 pt-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-smoke-dim">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.entries.map(({ item, index }) => {
                    const Icon = PORTAL_ICONS[item.icon];
                    const isActive = index === active;
                    return (
                      <button
                        key={item.id}
                        id={`palette-item-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseMove={() => setActive(index)}
                        onClick={() => navigate(item)}
                        className={cn(
                          "portal-palette-item flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150",
                          isActive
                            ? "border-crimson/40 bg-crimson/[0.12] text-bone"
                            : "border-transparent text-bone-dim hover:bg-white/[0.035]",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150",
                            isActive
                              ? "border-crimson/45 bg-crimson/15 text-crimson"
                              : "border-bone/10 bg-white/[0.025] text-smoke",
                          )}
                        >
                          <Icon className="size-4" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {item.label}
                          </span>
                          {item.hint ? (
                            <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.1em] text-smoke-dim">
                              {item.hint}
                            </span>
                          ) : null}
                        </span>
                        {isActive ? (
                          <CornerDownLeft
                            className="size-3.5 shrink-0 text-crimson"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-bone/10 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
          <span className="flex items-center gap-1.5">
            <span className="portal-kbd">↑</span>
            <span className="portal-kbd">↓</span>
            navigate
            <span className="portal-kbd ml-1">↵</span>
            open
          </span>
          <span className="tabular-nums">
            {filtered.length} of {items.length}
          </span>
        </div>
      </div>
    </dialog>
  );
}
