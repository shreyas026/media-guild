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
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke">
            <th className="pb-3 pr-4 font-medium">Ref</th>
            <th className="pb-3 pr-4 font-medium">Work engaged</th>
            {showCreator ? <th className="pb-3 pr-4 font-medium">Raised by</th> : null}
            <th className="pb-3 pr-4 font-medium">Students</th>
            <th className="pb-3 pr-4 font-medium">OD dates</th>
            <th className="pb-3 pr-4 font-medium">Status</th>
            {!compact ? <th className="pb-3 font-medium">Submitted</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-bone/10 align-top">
              <td className="py-3 pr-4 font-mono text-xs">
                <Link
                  href={`/portal/requests/${item.id}`}
                  className="text-bone underline decoration-crimson/60 underline-offset-4 transition hover:text-crimson"
                >
                  {item.code}
                </Link>
              </td>
              <td className="py-3 pr-4">
                <p className="max-w-[220px] truncate font-medium text-bone">{item.work}</p>
                {item.venue ? (
                  <p className="mt-0.5 max-w-[220px] truncate text-xs text-smoke-dim">{item.venue}</p>
                ) : null}
              </td>
              {showCreator ? (
                <td className="py-3 pr-4 text-sm text-bone-dim">{item.creatorName}</td>
              ) : null}
              <td className="py-3 pr-4 font-mono text-xs text-bone-dim">{item.participantCount}</td>
              <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs text-bone-dim">
                {dateRange(item.firstDate, item.lastDate)}
              </td>
              <td className="py-3 pr-4">
                <div className="flex flex-col items-start gap-1.5">
                  <StatusBadge status={item.status} />
                  {item.signatureState !== "NOT_REQUIRED" || item.status === "APPROVED" ? (
                    <SignatureBadge state={item.signatureState} status={item.status} />
                  ) : null}
                </div>
              </td>
              {!compact ? (
                <td className="whitespace-nowrap py-3 font-mono text-[11px] text-smoke">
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
