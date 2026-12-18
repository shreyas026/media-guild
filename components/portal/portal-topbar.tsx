"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus } from "lucide-react";
import { CommandPaletteTrigger } from "./command-palette";
import { MobileNav, type PortalUserSummary } from "./mobile-nav";
import type { PortalNavItem } from "./portal-nav";

function pageMeta(pathname: string): { eyebrow: string; title: string } {
  if (pathname === "/portal") return { eyebrow: "Guild Operations Studio", title: "Command Deck" };
  if (pathname === "/portal/requests/new") return { eyebrow: "On-duty", title: "New OD Request" };
  if (/^\/portal\/requests\/[^/]+\/edit$/.test(pathname)) return { eyebrow: "On-duty", title: "Edit Request" };
  if (/^\/portal\/requests\/[^/]+$/.test(pathname)) return { eyebrow: "On-duty", title: "Request Detail" };
  if (pathname.startsWith("/portal/requests")) return { eyebrow: "On-duty", title: "OD Requests" };
  if (pathname.startsWith("/portal/approvals")) return { eyebrow: "On-duty", title: "Domain Approvals" };
  if (pathname.startsWith("/portal/coordinator")) return { eyebrow: "On-duty", title: "Coordinator Queue" };
  if (pathname.startsWith("/portal/records")) return { eyebrow: "On-duty", title: "OD Register" };
  if (pathname.startsWith("/portal/notifications")) return { eyebrow: "Workspace", title: "Notifications" };
  if (pathname.startsWith("/portal/profile")) return { eyebrow: "Workspace", title: "Profile" };
  if (/^\/portal\/admin\/members\/[^/]+$/.test(pathname)) return { eyebrow: "Admin", title: "Member Record" };
  if (pathname.startsWith("/portal/admin/members")) return { eyebrow: "Admin", title: "Members" };
  if (pathname.startsWith("/portal/admin/domains")) return { eyebrow: "Admin", title: "Domains" };
  return { eyebrow: "Guild Operations Studio", title: "Portal" };
}

export function PortalTopbar({
  items,
  user,
  unread,
}: {
  items: PortalNavItem[];
  user: PortalUserSummary;
  unread: number;
}) {
  const pathname = usePathname();
  const meta = pageMeta(pathname);

  return (
    <header className="portal-topbar sticky top-0 z-30 border-b border-bone/10">
      <div className="flex h-16 items-center gap-2.5 px-4 sm:gap-3 md:px-8">
        <MobileNav items={items} user={user} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[9px] uppercase tracking-[0.22em] text-crimson">
            {meta.eyebrow}
          </p>
          <p className="truncate font-display text-xl leading-tight tracking-wide text-bone">
            {meta.title}
          </p>
        </div>

        <CommandPaletteTrigger className="shrink-0" />

        <Link
          href="/portal/requests/new"
          aria-label="New OD request"
          title="New OD request"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-crimson/45 bg-crimson/15 px-2.5 text-xs font-medium text-bone transition duration-300 hover:border-crimson hover:bg-crimson sm:px-3"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden xl:inline">New OD</span>
        </Link>

        <Link
          href="/portal/notifications"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          title="Notifications"
          className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-bone/12 bg-white/[0.03] text-bone-dim transition duration-300 hover:border-crimson/40 hover:bg-white/[0.06] hover:text-bone"
        >
          <Bell className="size-4" aria-hidden="true" />
          {unread > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson px-1 font-mono text-[9px] font-semibold leading-none text-white shadow-[0_0_0_2px_#070a12]">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
