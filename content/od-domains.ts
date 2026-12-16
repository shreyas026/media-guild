/**
 * Official Media Guild domains used by the On-Duty portal.
 * Kept separate from content/divisions.ts, which drives the public site's
 * creative practice areas.
 */
export type PortalDomain = {
  slug: string;
  name: string;
  description: string;
};

export const portalDomains: PortalDomain[] = [
  {
    slug: "photography",
    name: "Photography",
    description: "Stills, portraits, event coverage and photo archive for the Guild.",
  },
  {
    slug: "videography",
    name: "Videography",
    description: "Camera, lighting and on-location capture for Guild productions.",
  },
  {
    slug: "video-editing",
    name: "Video Editing",
    description: "Editing, colour, post-production and final delivery of Guild projects.",
  },
  {
    slug: "hosting",
    name: "Hosting",
    description: "Anchoring, event presentation, interviews and on-stage hosting for the Guild.",
  },
  {
    slug: "direction",
    name: "Direction",
    description: "Story, scripting, shot planning and creative direction for Guild productions.",
  },
  {
    slug: "vfx-motion-graphics",
    name: "VFX & Motion Graphics",
    description: "VFX, motion graphics, titles and visual design for Guild releases.",
  },
];
