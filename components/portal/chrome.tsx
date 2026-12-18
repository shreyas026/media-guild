import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABEL, STATUS_SHORT } from "@/lib/od";
import { getUnreadCount, listVisibleRequests } from "@/lib/queries";
import { PortalAmbient } from "./ambient";
import { CommandPalette, type PaletteItem } from "./command-palette";
import { PortalTopbar } from "./portal-topbar";
import { PortalNav, type PortalNavItem } from "./portal-nav";

function initialsOf(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s.]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "MG";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase() || "MG";
}

const NAV_HINTS: Record<string, string> = {
  "/portal": "Command Deck · studio overview",
  "/portal/requests": "Search and track OD requests",
  "/portal/requests/new": "Raise a new OD request",
  "/portal/approvals": "Approve rows for your domains",
  "/portal/coordinator": "Final approval, print and signatures",
  "/portal/records": "Full OD register and CSV export",
  "/portal/notifications": "Alerts and approval updates",
  "/portal/profile": "Account details and password",
  "/portal/admin/members": "Accounts, roles and domains",
  "/portal/admin/domains": "Guild practice areas",
};

export async function PortalChrome({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const [unread, recentRequests] = await Promise.all([
    getUnreadCount(user.id),
    listVisibleRequests(user, { limit: 8 }),
  ]);

  const items: PortalNavItem[] = [
    { href: "/portal", label: "Command Deck", icon: "dashboard" },
  ];

  if (user.role === "MEMBER") {
    items.push({
      href: "/portal/requests",
      label: "My OD requests",
      icon: "requests",
    });
  } else if (user.role === "BEARER") {
    items.push(
      { href: "/portal/requests", label: "OD requests", icon: "requests" },
      {
        href: "/portal/approvals",
        label: "Domain approvals",
        icon: "approvals",
      },
    );
  } else if (user.role === "FACULTY") {
    items.push(
      { href: "/portal/requests", label: "All OD requests", icon: "requests" },
      {
        href: "/portal/coordinator",
        label: "Coordinator queue",
        icon: "coordinator",
      },
      { href: "/portal/records", label: "OD register", icon: "records" },
    );
  } else {
    items.push(
      { href: "/portal/requests", label: "All OD requests", icon: "requests" },
      {
        href: "/portal/approvals",
        label: "Domain approvals",
        icon: "approvals",
      },
      {
        href: "/portal/coordinator",
        label: "Coordinator queue",
        icon: "coordinator",
      },
      { href: "/portal/records", label: "OD register", icon: "records" },
      { href: "/portal/admin/members", label: "Members", icon: "members" },
      { href: "/portal/admin/domains", label: "Domains", icon: "domains" },
    );
  }
  items.push(
    {
      href: "/portal/notifications",
      label: "Notifications",
      icon: "notifications",
      badge: unread,
    },
    { href: "/portal/profile", label: "Profile", icon: "profile" },
  );

  const userSummary = {
    name: user.name,
    initials: initialsOf(user.name),
    roleLabel: ROLE_LABEL[user.role],
    domainName: user.domainName,
    email: user.email,
    rollNo: user.rollNo,
  };

  const paletteItems: PaletteItem[] = [
    ...items.map((item) => ({
      id: `nav-${item.href.replace(/[^a-z0-9]+/gi, "-")}`,
      label: item.label,
      hint: NAV_HINTS[item.href] ?? "Open page",
      href: item.href,
      group: "Jump to",
      icon: item.icon,
      keywords: item.label,
    })),
    {
      id: "action-new-request",
      label: "Raise a new OD request",
      hint: "Start an on-duty request",
      href: "/portal/requests/new",
      group: "Actions",
      icon: "newRequest",
      keywords: "create od on duty new",
    },
    {
      id: "action-site",
      label: "Open the public site",
      hint: "mediaguild.in",
      href: "/",
      group: "Actions",
      icon: "site",
      keywords: "home website public media guild",
    },
    ...recentRequests.map((request) => ({
      id: `request-${request.id}`,
      label: `${request.code} · ${request.work}`,
      hint: `${STATUS_SHORT[request.status]} · ${request.creatorName}`,
      href: `/portal/requests/${request.id}`,
      group: "OD requests",
      icon: "requests" as const,
      keywords: [
        request.code,
        request.work,
        request.venue,
        request.creatorName,
        STATUS_SHORT[request.status],
      ].join(" "),
    })),
  ];

  return (
    <div className="portal-root min-h-screen text-bone">
      <PortalAmbient />
      <a href="#portal-main" className="portal-skip-link">
        Skip to workspace
      </a>

      <div className="relative z-10 flex min-h-screen">
        <aside className="portal-sidebar fixed inset-y-0 left-0 z-40 hidden w-[17.5rem] flex-col border-r border-bone/10 lg:flex">
          <div className="px-5 pb-4 pt-5">
            <Link href="/portal" className="flex items-center gap-3 rounded-xl">
              <span className="portal-orb-ring shrink-0">
                <Image
                  src="/brand/media-guild-mark-bone.png"
                  alt="Media Guild"
                  width={900}
                  height={755}
                  sizes="44px"
                  className="h-10 w-auto"
                />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg leading-none tracking-wide text-bone">
                  Guild <span className="text-crimson">Operations</span>
                </span>
                <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.2em] text-smoke">
                  Studio · Media Guild SIET
                </span>
              </span>
            </Link>

            <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-bone/10 bg-black/25 px-3 py-2">
              <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke">
                <span className="portal-pulse-dot" aria-hidden="true" />
                Workspace live
              </span>
              <Link
                href="/"
                className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim transition hover:text-bone"
              >
                Site ↗
              </Link>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            <p className="mb-2 px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-smoke-dim">
              Workspace
            </p>
            <PortalNav items={items} />
            <div className="mt-5 rounded-xl border border-bone/10 bg-white/[0.02] px-3 py-3">
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
                Command palette
                <span className="portal-kbd">⌘K</span>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-smoke">
                Jump to any page or search OD requests without leaving the keyboard.
              </p>
            </div>
          </div>

          <div className="border-t border-bone/10 px-5 py-4">
            <Link
              href="/portal/profile"
              className="-m-1 flex items-center gap-3 rounded-xl p-1 transition hover:bg-white/[0.03]"
            >
              <span className="portal-avatar size-10 text-xs" aria-hidden="true">
                {userSummary.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-bone">
                  {user.name}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.14em] text-smoke">
                  {ROLE_LABEL[user.role]}
                  {user.domainName ? ` · ${user.domainName}` : ""}
                </span>
              </span>
            </Link>
            <form action={logoutAction} className="mt-3">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-bone/12 px-3 py-2 text-xs font-medium text-smoke transition duration-300 hover:border-crimson/45 hover:bg-crimson/10 hover:text-bone"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:pl-[17.5rem]">
          <PortalTopbar
            items={items}
            user={userSummary}
            unread={unread}
          />
          <main
            id="portal-main"
            tabIndex={-1}
            className="relative mx-auto w-full max-w-[1220px] flex-1 px-4 pb-16 pt-6 outline-none md:px-8 md:pb-20 md:pt-8 lg:px-10"
          >
            {children}
          </main>
          <footer className="relative border-t border-bone/[0.06] px-4 py-5 md:px-8 lg:px-10">
            <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
              <span>Guild Operations Studio</span>
              <span>Media Guild · Sri Shakthi Institute of Engineering and Technology</span>
            </div>
          </footer>
        </div>
      </div>

      <CommandPalette items={paletteItems} />
    </div>
  );
}

export function PortalLoading() {
  return (
    <div className="portal-root flex min-h-screen items-center justify-center text-bone">
      <PortalAmbient />
      <div className="relative z-10 text-center">
        <div className="portal-orb-ring mx-auto">
          <Image
            src="/brand/media-guild-mark-bone.png"
            alt="Media Guild"
            width={900}
            height={755}
            sizes="80px"
            className="h-12 w-auto opacity-90"
          />
        </div>
        <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.24em] text-smoke">
          Warming the studio
          <span className="portal-loading-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </p>
      </div>
    </div>
  );
}
