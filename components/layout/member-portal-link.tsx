import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/cn";

type MemberPortalLinkProps = {
  variant?: "header" | "nav";
  className?: string;
};

/**
 * Shown only to signed-in Guild members. Reads the session server-side so the
 * public site never advertises the portal to visitors.
 */
export async function MemberPortalLink({
  variant = "header",
  className,
}: MemberPortalLinkProps) {
  const user = await getCurrentUser();
  if (!user) return null;

  if (variant === "nav") {
    return (
      <Link
        href="/portal"
        title={`Guild Portal — signed in as ${user.name}`}
        className={cn(
          "label inline-flex items-center gap-1.5 border border-crimson/60 bg-crimson/10 px-3 py-2.5 text-bone transition-colors hover:border-crimson hover:bg-crimson",
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-crimson" />
        Portal
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  return (
    <Link
      href="/portal"
      title={`Guild Portal — signed in as ${user.name}`}
      className={cn(
        "label group inline-flex items-center gap-2 border border-crimson/60 bg-crimson/10 px-4 py-2.5 text-bone transition-colors duration-300 hover:border-crimson hover:bg-crimson",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-crimson transition-colors duration-300 group-hover:bg-bone" />
      Portal
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
