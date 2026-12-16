import { getCurrentUser } from "@/lib/auth";
import { formatDateSheet, formatDateTime, todayIST } from "@/lib/dates";
import { ACTION_LABEL, SIGNATURE_LABEL, STATUS_LABEL, isStaffRole } from "@/lib/od";
import { getRecordsForExport } from "@/lib/queries";

function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return new Response("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? undefined;
  const q = url.searchParams.get("q")?.slice(0, 100) || undefined;

  const rows = await getRecordsForExport({ status, q });

  const header = [
    "Reference",
    "Status",
    "Principal signature",
    "Work engaged",
    "Venue",
    "Submitted",
    "Final approval",
    "Principal signed",
    "Raised by",
    "Roll no",
    "Student name",
    "Class / year",
    "Department",
    "Domain",
    "OD dates",
  ];

  const lines = [header.map(csvCell).join(",")];
  for (const row of rows) {
    const dates = (row.dates ?? "")
      .split("; ")
      .filter(Boolean)
      .map(formatDateSheet)
      .join(", ");
    lines.push(
      [
        row.code,
        STATUS_LABEL[row.status as keyof typeof STATUS_LABEL] ?? row.status,
        SIGNATURE_LABEL[row.signatureState as keyof typeof SIGNATURE_LABEL] ?? row.signatureState,
        row.work,
        row.venue,
        formatDateTime(row.submittedAt),
        row.approvedAt ? formatDateTime(row.approvedAt) : "",
        row.signedAt ? formatDateTime(row.signedAt) : "",
        row.creatorName,
        row.rollNo,
        row.participantName,
        `${row.classSection} / ${row.yearOfStudy}`.trim(),
        row.department,
        row.domainName,
        dates,
      ]
        .map(csvCell)
        .join(","),
    );
  }

  // Keep the unused label helper referenced for future column additions.
  void ACTION_LABEL;

  const csv = "\uFEFF" + lines.join("\r\n") + "\r\n";
  const filename = `media-guild-od-register-${todayIST()}.csv`;

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
