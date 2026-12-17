import { Suspense } from "react";
import { markAllReadAction, openNotificationAction } from "@/actions/notifications";
import { PortalLoading } from "@/components/portal/chrome";
import { SubmitButton } from "@/components/portal/submit-button";
import { Badge, Card, EmptyState, Flash, PageHeading } from "@/components/portal/ui";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { getNotifications } from "@/lib/queries";

type Search = Promise<{ ok?: string | string[]; error?: string | string[] }>;

export default function NotificationsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<PortalLoading />}>
      <NotificationsInner searchParams={searchParams} />
    </Suspense>
  );
}

const TYPE_TONE: Record<string, "info" | "success" | "warning" | "error"> = {
  approval: "warning",
  success: "success",
  warning: "error",
  info: "info",
};

const TYPE_CLASS: Record<string, string> = {
  approval: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  warning: "border-crimson/30 bg-crimson/10 text-[#e28d8d]",
  info: "border-sky-400/30 bg-sky-400/10 text-sky-200",
};

async function NotificationsInner({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const user = await requireUser();
  const items = await getNotifications(user.id);
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Portal"
        title="Notifications"
        description="Approval requests, returns, OD grants and signature updates appear here. Select one to open it."
        actions={
          unread > 0 ? (
            <form action={markAllReadAction}>
              <SubmitButton className="inline-flex items-center justify-center rounded-lg border border-bone/20 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06] disabled:opacity-60" pendingText="Marking…">
                Mark all as read ({unread})
              </SubmitButton>
            </form>
          ) : null
        }
      />

      <Flash ok={sp.ok} error={sp.error} />

      {items.length === 0 ? (
        <EmptyState title="No notifications yet">
          You will be notified when a request needs your approval, is approved, returned or marked
          signed by the Principal.
        </EmptyState>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => {
            const tone = TYPE_TONE[n.type] ?? "info";
            void tone;
            return (
              <Card
                key={n.id}
                className={
                  n.readAt
                    ? "border-bone/8 p-4 opacity-80 md:p-4"
                    : "border-crimson/25 p-4 md:p-4"
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!n.readAt ? (
                        <span
                          aria-label="Unread"
                          className="inline-block size-2 rounded-full bg-crimson"
                        />
                      ) : null}
                      <Badge className={TYPE_CLASS[n.type] ?? TYPE_CLASS.info}>
                        {n.type === "approval" ? "Action needed" : n.type}
                      </Badge>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-smoke-dim">
                        {formatDateTime(n.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-2 text-sm font-semibold text-bone">{n.title}</h2>
                    {n.body ? (
                      <p className="mt-1 text-sm leading-relaxed text-smoke">{n.body}</p>
                    ) : null}
                  </div>
                  <form action={openNotificationAction} className="shrink-0">
                    <input type="hidden" name="id" value={n.id} />
                    <SubmitButton
                      className="inline-flex items-center justify-center rounded-lg border border-bone/20 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-bone transition hover:border-bone/40 hover:bg-white/[0.06] disabled:opacity-60"
                      pendingText="Opening…"
                    >
                      Open →
                    </SubmitButton>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
