export type RosterTier = "office" | "co-office" | "member";

export type RosterYear = "IV" | "III" | "II" | "I" | "other";

export type RosterFocus = "VFX" | "Motion Graphics" | "Animation";

export type RosterMember = {
  name: string;
  year: RosterYear;
  department: string;
  tier: RosterTier;
  focus?: RosterFocus;
};

export type RosterCounts = {
  office: number;
  coOffice: number;
  members: number;
  total: number;
};

export type RosterGroup = {
  key: string;
  label: string;
  items: RosterMember[];
};

export const tierLabels: Record<RosterTier, string> = {
  office: "Office bearer",
  "co-office": "Co-office bearer",
  member: "Member",
};

export const yearLabels: Record<RosterYear, string> = {
  IV: "4th year",
  III: "3rd year",
  II: "2nd year",
  I: "1st year",
  other: "Year to confirm",
};

const tierGroups: { key: string; label: string; tier: RosterTier }[] = [
  { key: "office", label: "Office bearers", tier: "office" },
  { key: "co-office", label: "Co-office bearers", tier: "co-office" },
];

const yearGroups: { key: string; label: string; year: RosterYear }[] = [
  { key: "year-IV", label: "4th year members", year: "IV" },
  { key: "year-III", label: "3rd year members", year: "III" },
  { key: "year-II", label: "2nd year members", year: "II" },
  { key: "year-I", label: "1st year members", year: "I" },
  { key: "year-other", label: "Year to confirm", year: "other" },
];

export function getRosterCounts(
  members: readonly RosterMember[],
): RosterCounts {
  let office = 0;
  let coOffice = 0;
  let memberCount = 0;

  for (const member of members) {
    if (member.tier === "office") office += 1;
    else if (member.tier === "co-office") coOffice += 1;
    else memberCount += 1;
  }

  return {
    office,
    coOffice,
    members: memberCount,
    total: members.length,
  };
}

export function normaliseQuery(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function searchableText(member: RosterMember): string {
  const groupLabel =
    member.tier === "member"
      ? yearGroups.find((group) => group.year === member.year)?.label ?? ""
      : tierGroups.find((group) => group.tier === member.tier)?.label ?? "";

  return [
    member.name,
    member.department,
    member.year,
    yearLabels[member.year],
    tierLabels[member.tier],
    groupLabel,
    member.focus ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

function byName(a: RosterMember, b: RosterMember): number {
  return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
}

export function buildRosterGroups(
  members: readonly RosterMember[],
  query: string,
): { groups: RosterGroup[]; matchCount: number } {
  const needle = normaliseQuery(query);
  const filtered = needle
    ? members.filter((member) => searchableText(member).includes(needle))
    : [...members];

  const groups: RosterGroup[] = [];

  for (const group of tierGroups) {
    const items = filtered
      .filter((member) => member.tier === group.tier)
      .sort(byName);
    if (items.length > 0) {
      groups.push({ key: group.key, label: group.label, items });
    }
  }

  for (const group of yearGroups) {
    const items = filtered
      .filter(
        (member) => member.tier === "member" && member.year === group.year,
      )
      .sort(byName);
    if (items.length > 0) {
      groups.push({ key: group.key, label: group.label, items });
    }
  }

  return { groups, matchCount: filtered.length };
}

export function hasUnconfirmedYear(members: readonly RosterMember[]): boolean {
  return members.some(
    (member) => member.tier === "member" && member.year === "other",
  );
}
