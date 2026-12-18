"use client";

import {
  useCallback,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { saveDashboardLayoutAction } from "@/actions/preferences";
import {
  DEFAULT_DASHBOARD_ORDER,
  normalizeDashboardOrder,
  type DashboardWidgetId,
} from "@/lib/dashboard-widgets";
import { cn } from "@/lib/cn";

const WIDGET_LABELS: Record<DashboardWidgetId, string> = {
  hero: "Briefing",
  metrics: "Live metrics",
  focus: "Focus panel",
  recent: "Recent OD requests",
  pipeline: "OD pipeline",
  signals: "Signals",
  shortcuts: "Quick launch",
  identity: "Operator",
};

const WIDGET_SPANS: Record<DashboardWidgetId, string> = {
  hero: "md:col-span-12",
  metrics: "md:col-span-12",
  focus: "md:col-span-12 xl:col-span-5",
  recent: "md:col-span-12 xl:col-span-7",
  pipeline: "md:col-span-12 xl:col-span-7",
  signals: "md:col-span-12 xl:col-span-5",
  shortcuts: "md:col-span-6 xl:col-span-6",
  identity: "md:col-span-6 xl:col-span-6",
};

type SaveState = "idle" | "saving" | "saved" | "error";

export function DashboardDeck({
  initialOrder,
  widgets,
}: {
  initialOrder: DashboardWidgetId[];
  widgets: Record<DashboardWidgetId, ReactNode>;
}) {
  const [order, setOrder] = useState<DashboardWidgetId[]>(() =>
    normalizeDashboardOrder(initialOrder),
  );
  const [draggedId, setDraggedId] = useState<DashboardWidgetId | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    id: DashboardWidgetId;
    position: "before" | "after";
  } | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestOrder = useRef(order);
  const requestSeq = useRef(0);

  const persist = useCallback((next: DashboardWidgetId[]) => {
    latestOrder.current = next;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveState("saving");
    saveTimer.current = setTimeout(async () => {
      const seq = ++requestSeq.current;
      try {
        const result = await saveDashboardLayoutAction(next);
        if (seq !== requestSeq.current) return;
        setSaveState(result.ok ? "saved" : "error");
      } catch {
        if (seq === requestSeq.current) setSaveState("error");
      }
    }, 360);
  }, []);

  const applyOrder = useCallback(
    (next: DashboardWidgetId[]) => {
      setOrder(next);
      persist(next);
    },
    [persist],
  );

  const moveBy = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    applyOrder(next);
  };

  const resetLayout = () => {
    applyOrder([...DEFAULT_DASHBOARD_ORDER]);
  };

  const onDragStart = (
    event: DragEvent<HTMLSpanElement>,
    id: DashboardWidgetId,
  ) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
    const wrapper = event.currentTarget.closest(
      "[data-deck-id]",
    ) as HTMLElement | null;
    if (wrapper) {
      event.dataTransfer.setDragImage(wrapper, 28, 28);
    }
    setDraggedId(id);
    setDropTarget(null);
  };

  const onDragEnd = () => {
    setDraggedId(null);
    setDropTarget(null);
  };

  const isDefault = order.every(
    (id, index) => id === DEFAULT_DASHBOARD_ORDER[index],
  );

  const statusText: Record<SaveState, string> = {
    idle: "Layout synced to account",
    saving: "Saving layout…",
    saved: "Layout saved",
    error: "Couldn't save layout",
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
          <GripVertical className="size-3.5 text-crimson" aria-hidden="true" />
          Drag widgets to arrange your deck
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span
            role="status"
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em]",
              saveState === "error" ? "text-[#f0b3ae]" : "text-smoke-dim",
            )}
          >
            {saveState === "saving" ? (
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
            ) : saveState === "saved" ? (
              <Check className="size-3 text-emerald-300" aria-hidden="true" />
            ) : saveState === "error" ? (
              <AlertCircle className="size-3" aria-hidden="true" />
            ) : (
              <span className="size-1.5 rounded-full bg-emerald-300/80" aria-hidden="true" />
            )}
            {statusText[saveState]}
          </span>
          {saveState === "error" ? (
            <button
              type="button"
              onClick={() => persist(latestOrder.current)}
              className="rounded-md border border-crimson/40 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-bone transition hover:bg-crimson/15"
            >
              Retry
            </button>
          ) : null}
          <button
            type="button"
            onClick={resetLayout}
            disabled={isDefault}
            className="inline-flex items-center gap-1.5 rounded-lg border border-bone/12 bg-white/[0.025] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-smoke transition duration-300 hover:border-crimson/40 hover:text-bone disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset layout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-x-5 md:gap-y-7">
        {order.map((id, index) => {
          const content = widgets[id];
          if (!content) return null;
          const dropPosition =
            dropTarget?.id === id ? dropTarget.position : undefined;
          const label = WIDGET_LABELS[id];
          return (
            <section
              key={id}
              data-deck-id={id}
              data-dragging={draggedId === id ? "true" : undefined}
              data-drop={dropPosition}
              onDragOver={(event) => {
                if (!draggedId || draggedId === id) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                const rect = event.currentTarget.getBoundingClientRect();
                const position =
                  event.clientY < rect.top + rect.height / 2
                    ? "before"
                    : "after";
                setDropTarget((previous) =>
                  previous?.id === id && previous.position === position
                    ? previous
                    : { id, position },
                );
              }}
              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(event.relatedTarget as Node | null)
                ) {
                  setDropTarget((previous) =>
                    previous?.id === id ? null : previous,
                  );
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (!draggedId || draggedId === id) {
                  setDraggedId(null);
                  setDropTarget(null);
                  return;
                }
                const rect = event.currentTarget.getBoundingClientRect();
                const position =
                  event.clientY < rect.top + rect.height / 2
                    ? "before"
                    : "after";
                const next = order.filter((item) => item !== draggedId);
                const targetIndex = next.indexOf(id);
                if (targetIndex >= 0) {
                  next.splice(targetIndex + (position === "after" ? 1 : 0), 0, draggedId);
                }
                setDraggedId(null);
                setDropTarget(null);
                if (next.join(",") !== order.join(",")) applyOrder(next);
              }}
              className={cn(
                "portal-deck-item flex min-w-0 flex-col",
                WIDGET_SPANS[id] ?? "md:col-span-12",
              )}
            >
              <div className="portal-deck-bar">
                <span className="font-mono text-[9px] tabular-nums tracking-[0.16em] text-crimson">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-smoke-dim">
                  {label}
                </span>
                <span className="ml-auto flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveBy(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${label} earlier`}
                    title="Move earlier"
                    className="portal-deck-tool"
                  >
                    <ChevronUp className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBy(index, 1)}
                    disabled={index === order.length - 1}
                    aria-label={`Move ${label} later`}
                    title="Move later"
                    className="portal-deck-tool"
                  >
                    <ChevronDown className="size-3.5" aria-hidden="true" />
                  </button>
                  <span
                    draggable
                    onDragStart={(event) => onDragStart(event, id)}
                    onDragEnd={onDragEnd}
                    title="Drag to reorder"
                    aria-hidden="true"
                    className="portal-deck-tool portal-drag-handle inline-flex"
                  >
                    <GripVertical className="size-3.5" />
                  </span>
                </span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">{content}</div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
