export const brand = {
  kicker: "The new mark",
  title: "One mark. Two cuts.",
  aside: "Colour artwork on paper. Crimson and bone on the dark screen.",
  lead: "A clapperboard, a red M and a navy G — the Guild's mark arrives in one frame.",
  body: "The supplied artwork sets the clapperboard above the initials, with MEDIA GUILD beneath the rule. For the dark site, the same artwork is mapped to crimson and bone — never redrawn, only recut for contrast.",
  facts: [
    {
      label: "The clapper",
      text: "A striped clapperboard opens across the top of the mark, above the initials it frames.",
    },
    {
      label: "The initials",
      text: "The M is red, the G is navy, and the two letters lock together as the Guild's monogram.",
    },
    {
      label: "The wordmark",
      text: "MEDIA GUILD sits beneath the dividing rule, split into red and navy to match the monogram.",
    },
    {
      label: "The cut",
      text: "Red and navy stay in the source artwork. On dark screens they become Guild crimson and bone.",
    },
  ],
  specs: [
    ["Source", "1280 × 914 PNG"],
    ["Dark cut", "1200 × 1147 PNG"],
    ["Palette", "Red · navy / crimson · bone"],
    ["Files", "Mark / lockup / source"],
  ],
  note: "The supplied PNG is the source of truth. The site only trims, resizes and maps colours for the dark screen — the clapperboard, initials and wordmark are never redrawn.",
  assets: [
    {
      label: "MG mark",
      meta: "PNG · transparent",
      href: "/brand/media-guild-mark-bone.png",
      download: "media-guild-mark-bone.png",
      size: "900 × 755",
    },
    {
      label: "Full lockup",
      meta: "PNG · transparent",
      href: "/brand/media-guild-lockup-bone.png",
      download: "media-guild-lockup-bone.png",
      size: "1200 × 1147",
    },
    {
      label: "Source artwork",
      meta: "PNG · original",
      href: "/brand/original/media-guild-logo.png",
      download: "media-guild-logo.png",
      size: "1280 × 914",
    },
  ],
} as const;
