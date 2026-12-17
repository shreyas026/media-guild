"use client";

import { useMemo, useState } from "react";

type PickerMember = {
  id: string;
  name: string;
  rollNo: string | null;
  department: string;
  classSection: string;
  yearOfStudy: string;
  domainName: string;
};

export function ParticipantPicker({
  members,
  initialSelected = [],
}: {
  members: PickerMember[];
  initialSelected?: string[];
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set(initialSelected));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) =>
      [m.name, m.rollNo ?? "", m.department, m.classSection, m.domainName]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [members, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, PickerMember[]>();
    for (const member of filtered) {
      const list = map.get(member.domainName) ?? [];
      list.push(member);
      map.set(member.domainName, list);
    }
    return [...map.entries()];
  }, [filtered]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="rounded-xl border border-bone/15 bg-black/20 p-3">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, roll number, class or domain…"
          aria-label="Search students"
          className="w-full rounded-lg border border-bone/15 bg-white/[0.03] px-3 py-2 text-sm text-bone placeholder:text-smoke-dim/70 focus:border-crimson/70 focus:outline-none"
        />
        <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-smoke">
          {selected.size} selected
        </p>
      </div>

      <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
        {grouped.length === 0 ? (
          <p className="py-6 text-center text-sm text-smoke">No students match that search.</p>
        ) : null}
        {grouped.map(([domainName, list]) => (
          <div key={domainName}>
            <p className="sticky top-0 z-10 mb-1.5 bg-[#0b0e17] py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-crimson">
              {domainName}
            </p>
            <ul className="space-y-1">
              {list.map((member) => {
                const checked = selected.has(member.id);
                return (
                  <li key={member.id}>
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                        checked
                          ? "border-crimson/40 bg-crimson/10 text-bone"
                          : "border-transparent text-bone-dim hover:bg-white/[0.04]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(member.id)}
                        className="size-4 accent-[#cc3433]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-bone">{member.name}</span>
                        <span className="block truncate font-mono text-[11px] text-smoke">
                          {member.rollNo} · {member.classSection} / {member.yearOfStudy} ·{" "}
                          {member.department}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {[...selected].map((id) => (
        <input key={id} type="hidden" name="participantIds" value={id} />
      ))}
    </div>
  );
}
