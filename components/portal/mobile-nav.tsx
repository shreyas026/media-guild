"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { PortalNav, type PortalNavItem } from "./portal-nav";

export type PortalUserSummary = {
  name: string;
  initials: string;
  roleLabel: string;
  domainName: string | null;
  email: string;
  rollNo: string | null;
};

export function MobileNav({
  items,
  user,
}: {
  items: PortalNavItem[];
  user: PortalUserSummary;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label="Open navigation"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-bone/12 bg-white/[0.03] text-bone transition hover:border-crimson/40 hover:bg-crimson/10 lg:hidden"
      >
        <Menu className="size-4.5" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        className="portal-mobile-dialog"
        aria-label="Portal navigation"
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="portal-sidebar flex h-full w-full flex-col overflow-hidden border-r border-bone/10">
          <div className="flex items-center justify-between gap-3 border-b border-bone/10 px-4 py-4">
            <Link
              href="/portal"
              onClick={close}
              className="flex items-center gap-2.5 rounded-lg"
            >
              <Image
                src="/brand/media-guild-mark-bone.png"
                alt="Media Guild"
                width={900}
                height={755}
                sizes="40px"
                className="h-9 w-auto"
              />
              <span>
                <span className="block font-display text-base leading-none tracking-wide text-bone">
                  Operations Studio
                </span>
                <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.2em] text-smoke-dim">
                  Media Guild · SIET
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label="Close navigation"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-bone/12 text-bone transition hover:border-crimson hover:bg-crimson"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            <p className="mb-2 px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-smoke-dim">
              Workspace
            </p>
            <PortalNav items={items} onNavigate={close} />
          </div>

          <div className="border-t border-bone/10 px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="portal-avatar size-9 text-xs" aria-hidden="true">
                {user.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-bone">{user.name}</p>
                <p className="truncate font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">
                  {user.roleLabel}
                  {user.domainName ? ` · ${user.domainName}` : ""}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href="/portal/profile"
                onClick={close}
                className="inline-flex items-center justify-center rounded-lg border border-bone/15 px-3 py-2 text-xs text-bone-dim transition hover:border-bone/35 hover:text-bone"
              >
                Profile
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-bone/15 px-3 py-2 text-xs text-smoke transition hover:border-crimson/50 hover:text-bone"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
