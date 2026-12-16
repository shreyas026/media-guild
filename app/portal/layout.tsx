import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { PortalChrome, PortalLoading } from "@/components/portal/chrome";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Guild Portal",
  description: "On-duty permissions, approvals and records for Media Guild, SIET.",
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <PortalChrome user={user}>{children}</PortalChrome>;
}
