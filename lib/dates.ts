export const IST_TZ = "Asia/Kolkata";
export const MAX_OD_DAYS = 14;

/** Today's date in India Standard Time as YYYY-MM-DD. */
export function todayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidDateStr(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

/** Inclusive list of YYYY-MM-DD strings, capped at maxDays. Returns null if invalid. */
export function enumerateDates(
  start: string,
  end: string,
  maxDays = MAX_OD_DAYS,
): string[] | null {
  if (!isValidDateStr(start) || !isValidDateStr(end)) return null;
  if (end < start) return null;
  const out: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    out.push(cursor);
    if (out.length > maxDays) return null;
    cursor = addDays(cursor, 1);
  }
  return out;
}

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

/** DD/MM/YYYY for the official form. */
export function formatDateSheet(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function formatDateShort(dateStr: string): string {
  return formatDateSheet(dateStr);
}

/** 16 Dec 2026 */
export function formatDateLong(dateStr: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parseDate(dateStr));
}

/** 16 Dec 2026, 10:30 pm (IST) */
export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/** Compact list of OD dates, collapsing contiguous runs into ranges. */
export function formatDateList(dates: string[], short = false): string {
  const unique = [...new Set(dates)].sort();
  if (unique.length === 0) return "—";
  const fmt = short ? formatDateSheet : formatDateLong;
  const ranges: string[] = [];
  let runStart = unique[0];
  let prev = unique[0];
  const flush = () => {
    if (runStart === prev) ranges.push(fmt(runStart));
    else ranges.push(`${fmt(runStart)} – ${fmt(prev)}`);
  };
  for (let i = 1; i < unique.length; i++) {
    const cur = unique[i];
    if (cur === addDays(prev, 1)) {
      prev = cur;
    } else {
      flush();
      runStart = cur;
      prev = cur;
    }
  }
  flush();
  return ranges.join(", ");
}

export function formatClassYear(yearOfStudy: string, classSection: string): string {
  const cls = classSection.trim();
  const year = yearOfStudy.trim();
  if (cls && year) return `${cls} / ${year}`;
  return cls || year || "—";
}
