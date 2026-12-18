export const DASHBOARD_WIDGET_IDS = [
  "hero",
  "metrics",
  "focus",
  "recent",
  "pipeline",
  "signals",
  "shortcuts",
  "identity",
] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGET_IDS)[number];

export const DEFAULT_DASHBOARD_ORDER: DashboardWidgetId[] = [...DASHBOARD_WIDGET_IDS];

const KNOWN = new Set<string>(DASHBOARD_WIDGET_IDS);

/** Keeps saved order stable even if widgets are added or removed in a deploy. */
export function normalizeDashboardOrder(order: unknown): DashboardWidgetId[] {
  const seen = new Set<string>();
  const out: DashboardWidgetId[] = [];
  if (Array.isArray(order)) {
    for (const value of order) {
      if (typeof value === "string" && KNOWN.has(value) && !seen.has(value)) {
        seen.add(value);
        out.push(value as DashboardWidgetId);
      }
    }
  }
  for (const id of DASHBOARD_WIDGET_IDS) {
    if (!seen.has(id)) out.push(id);
  }
  return out;
}
