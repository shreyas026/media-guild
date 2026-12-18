import { Suspense } from "react";
import { PortalLoading } from "@/components/portal/chrome";
import { DashboardDeck } from "@/components/portal/dashboard-deck";
import {
  buildDashboardWidgets,
  type DashboardWidgetData,
} from "@/components/portal/dashboard-widgets";
import { Flash } from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { normalizeDashboardOrder } from "@/lib/dashboard-widgets";
import {
  getDashboardCounts,
  getDomainQueue,
  getNotifications,
  getUnreadCount,
} from "@/lib/queries";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function DashboardPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <DashboardInner searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireUser();
  const [counts, unread, notifications, queue] = await Promise.all([
    getDashboardCounts(user),
    getUnreadCount(user.id),
    getNotifications(user.id),
    getDomainQueue(user),
  ]);

  const data: DashboardWidgetData = {
    user,
    counts,
    unread,
    notifications,
    queueActionable: queue.filter((item) => item.myPendingCount > 0).length,
    queueOwnRowPending: queue.some((item) => item.includesOwnRow),
  };

  return (
    <div className="space-y-5">
      <Flash ok={sp.ok} error={sp.error} okTone="info" />
      <DashboardDeck
        initialOrder={normalizeDashboardOrder(user.dashboardLayout)}
        widgets={buildDashboardWidgets(data)}
      />
    </div>
  );
}
