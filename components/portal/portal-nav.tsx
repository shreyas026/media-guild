"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Bell,
  ClipboardCheck,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type NavIconKey =
  | "dashboard"
  | "requests"
  | "newRequest"
  | "approvals"
  | "coordinator"
  | "records"
  | "notifications"
  | "profile"
  | "members"
  | "domains"
  | "site";

export const PORTAL_ICONS: Record<NavIconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  requests: FileText,
  newRequest: PlusCircle,
  approvals: ClipboardCheck,
  coordinator: ListChecks,
  records: Archive,
  notifications: Bell,
  profile: UserRound,
  members: Users,
  domains: Layers,
  site: Globe,
};

export type PortalNavItem = {
  href: string;
  label: string;
  icon: NavIconKey;
  badge?: number;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/portal") return pathname === "/portal";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PortalNav({
  items,
  onNavigate,
}: {
  items: PortalNavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Portal" className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = PORTAL_ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : "false"}
            className={cn(
              "portal-nav-link group relative flex items-center gap-3 rounded-xl border px-2.5 py-2 text-sm transition",
              active
                ? "border-crimson/35 bg-crimson/[0.12] text-bone shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "border-transparent text-smoke hover:border-bone/10 hover:bg-white/[0.04] hover:text-bone",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300",
                active
                  ? "border-crimson/45 bg-crimson/15 text-crimson"
                  : "border-bone/10 bg-white/[0.025] text-smoke group-hover:border-bone/20 group-hover:text-bone",
              )}
            >
              <Icon className="size-4" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="portal-nav-badge inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-crimson px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-white">
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
