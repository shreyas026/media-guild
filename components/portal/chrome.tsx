import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/actions/auth";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/od";
import { getUnreadCount } from "@/lib/queries";
import { PortalNav, type NavItem } from "./portal-nav";

export async function PortalChrome({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const unread = await getUnreadCount(user.id);
  const items: NavItem[] = [{ href: "/portal", label: "Dashboard" }];

  if (user.role === "MEMBER") {
    items.push({ href: "/portal/requests", label: "My OD requests" });
  } else if (user.role === "BEARER") {
    items.push(
      { href: "/portal/requests", label: "OD requests" },
      { href: "/portal/approvals", label: "Domain approvals" },
    );
  } else if (user.role === "FACULTY") {
    items.push(
      { href: "/portal/requests", label: "All OD requests" },
      { href: "/portal/coordinator", label: "Coordinator queue" },
      { href: "/portal/records", label: "OD register" },
    );
  } else {
    items.push(
      { href: "/portal/requests", label: "All OD requests" },
      { href: "/portal/approvals", label: "Domain approvals" },
      { href: "/portal/coordinator", label: "Coordinator queue" },
      { href: "/portal/records", label: "OD register" },
      { href: "/portal/admin/members", label: "Members" },
      { href: "/portal/admin/domains", label: "Domains" },
    );
  }
  items.push(
    { href: "/portal/notifications", label: "Notifications", badge: unread },
    { href: "/portal/profile", label: "Profile" },
  );

  return (
    <div className="min-h-screen bg-ink text-bone">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col lg:flex-row">
        <aside className="border-b border-bone/10 bg-black/30 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 lg:px-5">
            <Link href="/portal" className="flex items-center gap-2.5 rounded-lg">
              <Image
                src="/brand/media-guild-mark-bone.png"
                alt="Media Guild"
                width={1200}
                height={470}
                sizes="48px"
                loading="eager"
                className="h-8 w-auto"
              />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-smoke">
                Guild Portal
              </span>
            </Link>
            <Link
              href="/"
              className="shrink-0 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-smoke-dim transition hover:text-bone"
            >
              Site ↗
            </Link>
          </div>

          <div className="px-3 pb-4 lg:px-3">
            <PortalNav items={items} />
          </div>

          <div className="mt-auto border-t border-bone/10 px-4 py-4 lg:px-5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-bone">{user.name}</p>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-smoke">
                {ROLE_LABEL[user.role]}
                {user.domainName ? ` · ${user.domainName}` : ""}
              </p>
            </div>
            <form action={logoutAction} className="mt-3">
              <button
                type="submit"
                className="w-full rounded-lg border border-bone/15 px-3 py-1.5 text-xs font-medium text-smoke transition hover:border-bone/35 hover:text-bone"
              >
                Sign out
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <main className="mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function PortalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink text-bone">
      <div className="text-center">
        <Image
          src="/brand/media-guild-mark-bone.png"
          alt="Media Guild"
          width={1200}
          height={470}
          sizes="80px"
          className="mx-auto h-12 w-auto opacity-80"
        />
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-smoke">
          Loading portal…
        </p>
      </div>
    </div>
  );
}
