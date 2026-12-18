import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  Bell,
  ClipboardCheck,
  FileText,
  Layers,
  ListChecks,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type { Notification } from "@/db/schema";
import type { SessionUser } from "@/lib/auth";
import type { DashboardWidgetId } from "@/lib/dashboard-widgets";
import { formatClassYear, formatDateTime } from "@/lib/dates";
import { initialsOf } from "@/lib/names";
import { ROLE_LABEL, STATUS_SHORT } from "@/lib/od";
import type { getDashboardCounts } from "@/lib/queries";
import { cn } from "@/lib/cn";
import { CommandPaletteTrigger } from "./command-palette";
import { RequestTable } from "./request-table";
import {
  Badge,
  btnPrimary,
  btnSecondary,
  Card,
  StatCard,
  StatusBadge,
} from "./ui";

export type DashboardCounts = Awaited<ReturnType<typeof getDashboardCounts>>;

export type DashboardWidgetData = {
  user: SessionUser;
  counts: DashboardCounts;
  unread: number;
  notifications: Notification[];
  queueActionable: number;
  queueOwnRowPending: boolean;
};

const ROLE_INDEX: Record<SessionUser["role"], string> = {
  MEMBER: "01",
  BEARER: "02",
  FACULTY: "03",
  ADMIN: "04",
};

function roleLine(user: SessionUser): string {
  if (user.role === "MEMBER") {
    return "Raise an OD request for yourself and track every approval.";
  }
  if (user.role === "BEARER") {
    return `Approve OD rows for ${user.domainName ?? "your domain"}.`;
  }
  if (user.role === "FACULTY") {
    return "Give final approval, print the official sheet and record the Principal's signature.";
  }
  return "Manage members, domains and the full OD register.";
}

function primaryAction(user: SessionUser): { href: string; label: string } {
  if (user.role === "BEARER") return { href: "/portal/approvals", label: "Domain approvals" };
  if (user.role === "FACULTY") return { href: "/portal/coordinator", label: "Coordinator queue" };
  if (user.role === "ADMIN") return { href: "/portal/coordinator", label: "Coordinator queue" };
  return { href: "/portal/requests", label: "My requests" };
}

function FocusFact({
  label,
  value,
  tone,
}: {
  label: string;
  value: ReactNode;
  tone?: "crimson" | "green" | "amber";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-bone/10 bg-white/[0.025] px-3 py-2.5 text-sm">
      <span className="text-smoke">{label}</span>
      <span
        className={cn(
          "text-right font-mono text-xs tabular-nums",
          tone === "crimson"
            ? "text-[#f0b3ae]"
            : tone === "green"
              ? "text-emerald-300"
              : tone === "amber"
                ? "text-amber-200"
                : "text-bone",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function FocusShell({
  eyebrow,
  title,
  description,
  percent,
  gaugeLabel,
  gaugeValue,
  href,
  hrefLabel,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  percent: number;
  gaugeLabel: string;
  gaugeValue: ReactNode;
  href: string;
  hrefLabel: string;
  children: ReactNode;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <Card className="flex h-full flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            {title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-smoke">
            {description}
          </p>
        </div>
        <Link href={href} className="portal-link-arrow shrink-0">
          {hrefLabel}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="flex flex-1 flex-col items-center gap-5 sm:flex-row">
        <div
          className="portal-gauge shrink-0"
          style={{ "--gauge": `${clamped}%` } as CSSProperties}
          role="img"
          aria-label={`${gaugeValue}: ${gaugeLabel}`}
        >
          <span className="portal-gauge-orbit" aria-hidden="true" />
          <div className="text-center">
            <p className="font-display text-[1.75rem] leading-none text-bone">
              {gaugeValue}
            </p>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-smoke-dim">
              {gaugeLabel}
            </p>
          </div>
        </div>
        <div className="w-full min-w-0 flex-1 space-y-2.5">{children}</div>
      </div>
    </Card>
  );
}

function HeroWidget({ user, counts }: { user: SessionUser; counts: DashboardCounts }) {
  const firstName = user.name.split(/\s+/)[0] ?? user.name;
  const secondary = primaryAction(user);
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <section className="portal-panel portal-hero-glow relative flex h-full flex-col overflow-hidden p-6 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full border border-crimson/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-0 select-none font-display text-[11rem] leading-none text-bone/[0.03]"
      >
        {ROLE_INDEX[user.role]}
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-crimson via-crimson/50 to-transparent"
      />

      <div className="relative flex flex-wrap items-center gap-2.5">
        <span className="portal-pulse-dot" aria-hidden="true" />
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-crimson">
          {ROLE_LABEL[user.role]}
          {user.domainName ? ` · ${user.domainName}` : ""}
        </p>
        <span className="ml-auto hidden font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim sm:inline">
          {today}
        </span>
      </div>

      <h1 className="relative mt-4 max-w-[16ch] font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.86] tracking-wide text-bone">
        Welcome, <span className="portal-shimmer-text">{firstName}</span>.
      </h1>
      <p className="relative mt-4 max-w-[54ch] text-sm leading-relaxed text-smoke md:text-[0.95rem]">
        {roleLine(user)}
      </p>

      <div className="relative mt-6 flex flex-wrap items-center gap-2.5">
        <Link href="/portal/requests/new" className={btnPrimary}>
          <Plus className="size-4" aria-hidden="true" />
          New OD request
        </Link>
        <Link href={secondary.href} className={btnSecondary}>
          {secondary.label}
        </Link>
        <CommandPaletteTrigger className="bg-black/25" />
      </div>

      <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-bone/10 pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
        <span className="flex items-center gap-2">
          <span className="portal-pulse-dot" aria-hidden="true" />
          Studio online
        </span>
        <span>
          {counts.total} request{counts.total === 1 ? "" : "s"} in view
        </span>
        <span className="sm:hidden">{today}</span>
      </div>
    </section>
  );
}

function MetricsWidget({ user, counts, unread }: DashboardWidgetData) {
  const cards: ReactNode[] = [];

  if (user.role === "MEMBER") {
    cards.push(
      <StatCard
        key="pending"
        label="Awaiting approval"
        value={counts.pendingDomain + counts.pendingCoordinator}
        hint="With domain bearer or faculty"
        accent
        href="/portal/requests"
      />,
      <StatCard
        key="approved"
        label="OD approved"
        value={counts.approved}
        hint="Granted by faculty"
        href="/portal/requests?status=APPROVED"
      />,
      <StatCard
        key="returned"
        label="Returned"
        value={counts.returned}
        hint="Needs your changes"
        href="/portal/requests?status=RETURNED"
      />,
      <StatCard
        key="unread"
        label="Unread alerts"
        value={unread}
        hint="Portal notifications"
        href="/portal/notifications"
      />,
    );
  } else if (user.role === "BEARER") {
    cards.push(
      <StatCard
        key="rows"
        label="Rows awaiting you"
        value={counts.myPendingApprovalRows}
        hint={`Students from ${user.domainName ?? "your domain"}`}
        accent
        href="/portal/approvals"
      />,
      <StatCard
        key="domain"
        label="Domain review"
        value={counts.pendingDomain}
        hint="Requests in domain stage"
        href="/portal/approvals"
      />,
      <StatCard
        key="approved"
        label="OD approved"
        value={counts.approved}
        hint="Granted by faculty"
        href="/portal/requests?status=APPROVED"
      />,
      <StatCard
        key="unread"
        label="Unread alerts"
        value={unread}
        hint="Portal notifications"
        href="/portal/notifications"
      />,
    );
  } else if (user.role === "FACULTY") {
    cards.push(
      <StatCard
        key="awaiting"
        label="Awaiting final approval"
        value={counts.pendingCoordinator}
        hint="All domain rows approved"
        accent
        href="/portal/coordinator"
      />,
      <StatCard
        key="signature"
        label="Principal signature due"
        value={counts.awaitingSignature}
        hint="Print, sign and record"
        href="/portal/coordinator"
      />,
      <StatCard
        key="signed"
        label="Signed & archived"
        value={counts.signed}
        hint="Principal signed"
        href="/portal/records"
      />,
      <StatCard
        key="total"
        label="Total requests"
        value={counts.total}
        hint="All time in view"
        href="/portal/records"
      />,
    );
  } else {
    cards.push(
      <StatCard
        key="domain"
        label="Domain review"
        value={counts.pendingDomain}
        hint="Pending office bearers"
        accent
        href="/portal/approvals"
      />,
      <StatCard
        key="faculty"
        label="Faculty review"
        value={counts.pendingCoordinator}
        hint="Pending final approval"
        href="/portal/coordinator"
      />,
      <StatCard
        key="signature"
        label="Signature due"
        value={counts.awaitingSignature}
        hint="Principal sign-off pending"
        href="/portal/coordinator"
      />,
      <StatCard
        key="total"
        label="Total requests"
        value={counts.total}
        hint="All time in view"
        href="/portal/records"
      />,
    );
  }

  return <div className="grid h-full grid-cols-2 gap-3 md:grid-cols-4">{cards}</div>;
}

function FocusWidget(data: DashboardWidgetData) {
  const { user, counts } = data;

  if (user.role === "MEMBER") {
    const percent =
      counts.total > 0 ? Math.round((counts.approved / counts.total) * 100) : 0;
    const latest = counts.visible[0];
    return (
      <FocusShell
        eyebrow="Your OD pulse"
        title="Approval momentum"
        description={
          counts.total > 0
            ? `${counts.approved} of ${counts.total} request${counts.total === 1 ? "" : "s"} in your view are fully approved.`
            : "No OD requests yet. Once you raise one, its progress shows here."
        }
        percent={percent}
        gaugeLabel="approved"
        gaugeValue={counts.total > 0 ? `${percent}%` : "—"}
        href="/portal/requests"
        hrefLabel="Requests"
      >
        <FocusFact
          label="Awaiting approval"
          value={counts.pendingDomain + counts.pendingCoordinator}
          tone="amber"
        />
        <FocusFact
          label="Returned for changes"
          value={counts.returned}
          tone={counts.returned > 0 ? "crimson" : undefined}
        />
        {latest ? (
          <Link href={`/portal/requests/${latest.id}`} className="portal-row-card block p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-crimson">
                {latest.code}
              </span>
              <StatusBadge status={latest.status} />
            </div>
            <p className="mt-1.5 truncate text-sm font-medium text-bone">
              {latest.work}
            </p>
            <p className="mt-0.5 text-[11px] text-smoke-dim">
              Latest request · {latest.participantCount} student
              {latest.participantCount === 1 ? "" : "s"}
            </p>
          </Link>
        ) : null}
      </FocusShell>
    );
  }

  if (user.role === "BEARER") {
    const percent =
      counts.pendingDomain === 0
        ? 100
        : Math.round((data.queueActionable / counts.pendingDomain) * 100);
    return (
      <FocusShell
        eyebrow="Approval desk"
        title={user.domainName ? `${user.domainName} queue` : "Domain queue"}
        description={
          counts.pendingDomain === 0
            ? "Nothing is waiting at the domain stage right now."
            : `${data.queueActionable} of ${counts.pendingDomain} domain-stage request${counts.pendingDomain === 1 ? "" : "s"} need${data.queueActionable === 1 ? "s" : ""} your sign-off.`
        }
        percent={percent}
        gaugeLabel="rows for you"
        gaugeValue={counts.myPendingApprovalRows}
        href="/portal/approvals"
        hrefLabel="Approve"
      >
        <FocusFact
          label="Rows awaiting you"
          value={counts.myPendingApprovalRows}
          tone={counts.myPendingApprovalRows > 0 ? "crimson" : "green"}
        />
        <FocusFact
          label="Domain-stage requests"
          value={counts.pendingDomain}
          tone={counts.pendingDomain > 0 ? "amber" : "green"}
        />
        {data.queueOwnRowPending ? (
          <FocusFact
            label="Your own row pending"
            value="Excluded from your approval"
            tone="crimson"
          />
        ) : null}
      </FocusShell>
    );
  }

  if (user.role === "FACULTY") {
    const percent =
      counts.total > 0 ? Math.round((counts.approved / counts.total) * 100) : 0;
    return (
      <FocusShell
        eyebrow="Final approval"
        title="Coordinator desk"
        description={`${counts.approved} of ${counts.total} request${counts.total === 1 ? "" : "s"} in view are approved.`}
        percent={percent}
        gaugeLabel="approved"
        gaugeValue={`${percent}%`}
        href="/portal/coordinator"
        hrefLabel="Queue"
      >
        <FocusFact
          label="Awaiting final approval"
          value={counts.pendingCoordinator}
          tone={counts.pendingCoordinator > 0 ? "amber" : "green"}
        />
        <FocusFact
          label="Principal signature due"
          value={counts.awaitingSignature}
          tone={counts.awaitingSignature > 0 ? "crimson" : undefined}
        />
        <FocusFact label="Signed & archived" value={counts.signed} tone="green" />
      </FocusShell>
    );
  }

  const percent =
    counts.total > 0 ? Math.round((counts.approved / counts.total) * 100) : 0;
  return (
    <FocusShell
      eyebrow="Oversight"
      title="Studio operations"
      description={`${counts.pendingDomain} at domain review and ${counts.pendingCoordinator} at faculty review across ${counts.total} request${counts.total === 1 ? "" : "s"}.`}
      percent={percent}
      gaugeLabel="approved"
      gaugeValue={`${percent}%`}
      href="/portal/coordinator"
      hrefLabel="Queue"
    >
      <FocusFact
        label="Domain review pending"
        value={counts.pendingDomain}
        tone={counts.pendingDomain > 0 ? "amber" : "green"}
      />
      <FocusFact
        label="Faculty review pending"
        value={counts.pendingCoordinator}
        tone={counts.pendingCoordinator > 0 ? "amber" : "green"}
      />
      <FocusFact
        label="Signature due"
        value={counts.awaitingSignature}
        tone={counts.awaitingSignature > 0 ? "crimson" : undefined}
      />
    </FocusShell>
  );
}

function RecentWidget({ data }: { data: DashboardWidgetData }) {
  const { user, counts } = data;
  const recent = counts.visible.slice(0, 5);
  return (
    <Card className="flex h-full flex-col">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            Register feed
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            Recent OD requests
          </h2>
        </div>
        <Link href="/portal/requests" className="portal-link-arrow shrink-0">
          All requests
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      {recent.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-bone/12 px-6 py-10 text-center">
          <span className="portal-empty-rings" aria-hidden="true">
            <FileText className="size-5" />
          </span>
          <p className="font-serif text-xl italic text-bone">No OD requests yet</p>
          <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-smoke-dim">
            Raise a new request and it will appear here with its approval trail.
          </p>
        </div>
      ) : (
        <RequestTable
          items={recent}
          showCreator={user.role !== "MEMBER"}
          compact
        />
      )}
    </Card>
  );
}

function PipelineWidget({ data }: { data: DashboardWidgetData }) {
  const { counts } = data;
  const stages = [
    {
      status: "PENDING_DOMAIN",
      label: "Domain review",
      count: counts.pendingDomain,
      bar: "bg-amber-400",
      dot: "bg-amber-300",
    },
    {
      status: "PENDING_COORDINATOR",
      label: "Faculty review",
      count: counts.pendingCoordinator,
      bar: "bg-sky-400",
      dot: "bg-sky-300",
    },
    {
      status: "APPROVED",
      label: "Approved",
      count: counts.approved,
      bar: "bg-emerald-400",
      dot: "bg-emerald-300",
    },
    {
      status: "RETURNED",
      label: "Returned",
      count: counts.returned,
      bar: "bg-crimson",
      dot: "bg-crimson",
    },
  ];
  const totalStages = stages.reduce((sum, stage) => sum + stage.count, 0);
  const denominator = Math.max(1, totalStages);

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            Flow
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            OD pipeline
          </h2>
        </div>
        <Link href="/portal/requests" className="portal-link-arrow shrink-0">
          Explore
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div
        className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-white/[0.05] ring-1 ring-inset ring-bone/5"
        role="img"
        aria-label={stages
          .map((stage) => `${stage.label}: ${stage.count}`)
          .join(", ")}
      >
        {stages.map((stage) =>
          stage.count > 0 ? (
            <span
              key={stage.status}
              className={cn("h-full transition-[width] duration-700", stage.bar)}
              style={{ width: `${(stage.count / denominator) * 100}%` }}
            />
          ) : null,
        )}
      </div>

      <div className="mt-4 grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
        {stages.map((stage) => (
          <Link
            key={stage.status}
            href={`/portal/requests?status=${stage.status}`}
            className="portal-row-card group flex items-center justify-between gap-3 px-3.5 py-3"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className={cn("size-2 shrink-0 rounded-full", stage.dot)} />
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-bone">
                  {stage.label}
                </span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-smoke-dim">
                  {STATUS_SHORT[stage.status as keyof typeof STATUS_SHORT]}
                </span>
              </span>
            </span>
            <span className="font-display text-2xl leading-none text-bone">
              {stage.count}
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-4 border-t border-bone/10 pt-3 text-xs leading-relaxed text-smoke-dim">
        Every request in your view ({counts.total} total). Rejected and cancelled
        requests stay in the register.
      </p>
    </Card>
  );
}

function SignalsWidget({ data }: { data: DashboardWidgetData }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            Live feed
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            Signals
          </h2>
        </div>
        <Link href="/portal/notifications" className="portal-link-arrow shrink-0">
          Inbox
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-2xl border border-crimson/20 bg-crimson/[0.06] px-4 py-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-crimson/35 bg-crimson/10 text-crimson">
          <Bell className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-2xl leading-none text-bone">
            {data.unread}
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke">
            Unread alert{data.unread === 1 ? "" : "s"}
          </p>
        </div>
        {data.unread > 0 ? (
          <span className="portal-pulse-dot ml-auto" aria-hidden="true" />
        ) : null}
      </div>

      {data.notifications.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-smoke">
          No notifications yet. Approval requests, returns and OD grants will
          appear here.
        </p>
      ) : (
        <ul className="mt-3 flex-1 space-y-2">
          {data.notifications.slice(0, 4).map((item) => (
            <li key={item.id}>
              <Link
                href="/portal/notifications"
                className="group flex items-start gap-3 rounded-xl border border-bone/10 bg-white/[0.02] px-3 py-2.5 transition hover:border-crimson/30 hover:bg-white/[0.035]"
              >
                <span
                  className={cn(
                    "mt-1.5 size-1.5 shrink-0 rounded-full",
                    item.readAt ? "bg-smoke-dim/50" : "bg-crimson",
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-xs",
                      item.readAt ? "text-smoke" : "font-medium text-bone",
                    )}
                  >
                    {item.title}
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-smoke-dim">
                    {formatDateTime(item.createdAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ShortcutsWidget({ user }: { user: SessionUser }) {
  const shortcuts: {
    href: string;
    label: string;
    description: string;
    icon: typeof FileText;
  }[] = [];

  if (user.role === "MEMBER") {
    shortcuts.push(
      {
        href: "/portal/requests/new",
        label: "New OD request",
        description: "Raise a request for yourself",
        icon: Plus,
      },
      {
        href: "/portal/requests",
        label: "My OD requests",
        description: "Track approvals and returns",
        icon: FileText,
      },
      {
        href: "/portal/notifications",
        label: "Notifications",
        description: "Approval and OD updates",
        icon: Bell,
      },
      {
        href: "/portal/profile",
        label: "Profile",
        description: "Account and password",
        icon: UserRound,
      },
    );
  } else if (user.role === "BEARER") {
    shortcuts.push(
      {
        href: "/portal/approvals",
        label: "Domain approvals",
        description: "Sign off rows in your domains",
        icon: ClipboardCheck,
      },
      {
        href: "/portal/requests/new",
        label: "New OD request",
        description: "Raise a request for students",
        icon: Plus,
      },
      {
        href: "/portal/requests",
        label: "OD requests",
        description: "Every request you can view",
        icon: FileText,
      },
      {
        href: "/portal/notifications",
        label: "Notifications",
        description: "Approval and OD updates",
        icon: Bell,
      },
    );
  } else if (user.role === "FACULTY") {
    shortcuts.push(
      {
        href: "/portal/coordinator",
        label: "Coordinator queue",
        description: "Final approval and signatures",
        icon: ListChecks,
      },
      {
        href: "/portal/requests",
        label: "All OD requests",
        description: "Open the complete queue",
        icon: FileText,
      },
      {
        href: "/portal/records",
        label: "OD register",
        description: "Search and export CSV",
        icon: Archive,
      },
      {
        href: "/portal/notifications",
        label: "Notifications",
        description: "Actionable updates",
        icon: Bell,
      },
    );
  } else {
    shortcuts.push(
      {
        href: "/portal/admin/members",
        label: "Manage members",
        description: "Accounts, roles and domains",
        icon: Users,
      },
      {
        href: "/portal/admin/domains",
        label: "Manage domains",
        description: "Practice areas and counts",
        icon: Layers,
      },
      {
        href: "/portal/approvals",
        label: "Domain approvals",
        description: "Approve pending rows",
        icon: ClipboardCheck,
      },
      {
        href: "/portal/coordinator",
        label: "Coordinator queue",
        description: "Final approval and signatures",
        icon: ListChecks,
      },
      {
        href: "/portal/records",
        label: "OD register",
        description: "Search and export CSV",
        icon: Archive,
      },
      {
        href: "/portal/requests/new",
        label: "New OD request",
        description: "Raise a request for students",
        icon: Plus,
      },
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            Fast lanes
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            Quick launch
          </h2>
        </div>
        <ShieldCheck className="size-5 text-smoke-dim" aria-hidden="true" />
      </div>
      <div className="mt-4 grid flex-1 gap-2 sm:grid-cols-2">
        {shortcuts.map((shortcut) => {
          const Icon = shortcut.icon;
          return (
            <Link
              key={`${shortcut.href}-${shortcut.label}`}
              href={shortcut.href}
              className="portal-shortcut"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-bone/10 bg-white/[0.03] text-crimson">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {shortcut.label}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-smoke-dim">
                  {shortcut.description}
                </span>
              </span>
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </Card>
  );
}

function IdentityWidget({ user }: { user: SessionUser }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crimson">
            Signed in
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-wide text-bone">
            Operator
          </h2>
        </div>
        <Badge tone="green">Active session</Badge>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <span className="portal-orb-ring shrink-0">
          <span className="portal-avatar size-14 text-lg" aria-hidden="true">
            {initialsOf(user.name)}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-2xl leading-tight text-bone">
            {user.name}
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-crimson">
            {ROLE_LABEL[user.role]}
            {user.domainName ? ` · ${user.domainName}` : ""}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid flex-1 grid-cols-1 gap-x-4 gap-y-3 border-t border-bone/10 pt-4 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
            Email
          </dt>
          <dd className="mt-1 truncate text-bone-dim">{user.email}</dd>
        </div>
        {user.rollNo ? (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
              Roll no.
            </dt>
            <dd className="mt-1 font-mono text-xs text-bone-dim">{user.rollNo}</dd>
          </div>
        ) : null}
        {user.department ? (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
              Department
            </dt>
            <dd className="mt-1 text-bone-dim">{user.department}</dd>
          </div>
        ) : null}
        {user.classSection ? (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-smoke-dim">
              Class / year
            </dt>
            <dd className="mt-1 text-bone-dim">
              {formatClassYear(user.yearOfStudy, user.classSection)}
            </dd>
          </div>
        ) : null}
      </dl>

      <Link href="/portal/profile" className="portal-link-arrow mt-4 w-fit">
        Manage profile
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Card>
  );
}

export function buildDashboardWidgets(
  data: DashboardWidgetData,
): Record<DashboardWidgetId, ReactNode> {
  return {
    hero: <HeroWidget user={data.user} counts={data.counts} />,
    metrics: <MetricsWidget {...data} />,
    focus: <FocusWidget {...data} />,
    recent: <RecentWidget data={data} />,
    pipeline: <PipelineWidget data={data} />,
    signals: <SignalsWidget data={data} />,
    shortcuts: <ShortcutsWidget user={data.user} />,
    identity: <IdentityWidget user={data.user} />,
  };
}
