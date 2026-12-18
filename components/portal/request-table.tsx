import Link from "next/link";
import { formatDateShort, formatDateTime } from "@/lib/dates";
import type { RequestListItem } from "@/lib/queries";
import { SignatureBadge, StatusBadge } from "./ui";

function dateRange(first: string | null, last: string | null): string {
  if (!first) return "—";
  if (!last || last === first) return formatDateShort(first);
  return `${formatDateShort(first)} – ${formatDateShort(last)}`;
}

export function RequestTable({
  items,
  showCreator = false,
  compact = false,
}: {
  items: RequestListItem[];
  showCreator?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="portal-table-wrap">
      <table className="portal-table min-w-[680px]">
        <thead>
          <tr>
            <th>Ref</th>
            <th>Work engaged</th>
            {showCreator ? <th>Raised by</th> : null}
            <th>Students</th>
            <th>OD dates</th>
            <th>Status</th>
            {!compact ? <th>Submitted</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="align-top">
              <td className="whitespace-nowrap font-mono text-xs">
                <Link
                  href={`/portal/requests/${item.id}`}
                  className="text-bone underline decoration-crimson/60 underline-offset-4 transition hover:text-crimson"
                >
                  {item.code}
                </Link>
              </td>
              <td>
                <p className="max-w-[240px] truncate font-medium text-bone">{item.work}</p>
                {item.venue ? (
                  <p className="mt-0.5 max-w-[240px] truncate text-xs text-smoke-dim">
                    {item.venue}
                  </p>
                ) : null}
              </td>
              {showCreator ? (
                <td className="text-sm text-bone-dim">{item.creatorName}</td>
              ) : null}
              <td className="font-mono text-xs text-bone-dim">{item.participantCount}</td>
              <td className="whitespace-nowrap font-mono text-xs text-bone-dim">
                {dateRange(item.firstDate, item.lastDate)}
              </td>
              <td>
                <div className="flex flex-col items-start gap-1.5">
                  <StatusBadge status={item.status} />
                  {item.signatureState !== "NOT_REQUIRED" || item.status === "APPROVED" ? (
                    <SignatureBadge state={item.signatureState} status={item.status} />
                  ) : null}
                </div>
              </td>
              {!compact ? (
                <td className="whitespace-nowrap font-mono text-[11px] text-smoke">
                  {formatDateTime(item.submittedAt)}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
