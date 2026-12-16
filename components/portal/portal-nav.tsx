"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = {
  href: string;
  label: string;
  badge?: number;
};

export function PortalNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Portal" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {items.map((item) => {
        const active =
          item.href === "/portal"
            ? pathname === "/portal"
            : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition ${
              active
                ? "bg-crimson/15 text-bone ring-1 ring-inset ring-crimson/35"
                : "text-smoke hover:bg-white/[0.05] hover:text-bone"
            }`}
          >
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-crimson px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
