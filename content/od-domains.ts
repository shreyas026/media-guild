/**
 * Official Media Guild domains, shared by the On-Duty portal and the public
 * site's practice areas (content/divisions.ts mirrors this list).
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
  {
    slug: "graphic-design",
    name: "Graphic Design",
    description: "Posters, branding, social graphics and visual identity for the Guild.",
  },
];
