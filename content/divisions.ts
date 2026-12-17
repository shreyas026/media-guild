export type Division = {
  index: string;
  slug: string;
  title: string;
  line: string;
  description: string;
  icon: "camera" | "video" | "scissors" | "mic" | "clapper" | "sparkles" | "palette";
  image: string;
  alt: string;
  capabilities: string[];
};

/**
 * The seven official Media Guild domains.
 * These match the domains managed in the Guild Portal.
 */
export const divisions: Division[] = [
  {
    index: "01",
    slug: "photography",
    title: "Photography",
    line: "The frame that survives the applause.",
    description:
      "Event coverage, portraits, posters and archive stills. The Guild documents the institution one decisive moment at a time.",
    icon: "camera",
    image: "/media/work/camera.jpg",
    alt: "A DSLR camera and lens on a pale surface.",
    capabilities: ["Events", "Portraits", "Stills", "Archive"],
  },
  {
    index: "02",
    slug: "videography",
    title: "Videography",
    line: "Light is the first language.",
    description:
      "Camera, lighting and on-location capture. We shoot in corridors, courtyards, classrooms and anywhere else a frame decides to live.",
    icon: "video",
    image: "/media/work/gimbal.jpg",
    alt: "A cinema camera stabiliser isolated against a black background.",
    capabilities: ["Camera", "Lighting", "Grip", "On-location"],
  },
  {
    index: "03",
    slug: "video-editing",
    title: "Video Editing",
    line: "The story is rewritten in the timeline.",
    description:
      "Editing, colour and post-production. We find the film inside the footage and cut everything that stands in its way.",
    icon: "scissors",
    image: "/media/work/edit.jpg",
    alt: "A laptop in magenta and blue light, screen glowing in the dark.",
    capabilities: ["Edit", "Colour", "Post-production", "Delivery"],
  },
  {
    index: "04",
    slug: "hosting",
    title: "Hosting",
    line: "The Guild's voice in the room.",
    description:
      "Anchoring, event presentation, interviews and on-stage hosting. We carry the story from the edit suite to the audience.",
    icon: "mic",
    image: "/media/work/stage.jpg",
    alt: "Performers silhouetted against a deep red stage curtain.",
    capabilities: ["Anchoring", "Stage", "Interviews", "Live events"],
  },
  {
    index: "05",
    slug: "direction",
    title: "Direction",
    line: "From first logline to final export.",
    description:
      "Story, scripting, shot planning and creative direction. We build the story, the shot list and the room around it, then direct it into existence.",
    icon: "clapper",
    image: "/media/work/clapper.jpg",
    alt: "A clapperboard held against a bright sky, photographed from behind.",
    capabilities: ["Story", "Scripting", "Shot planning", "Creative direction"],
  },
  {
    index: "06",
    slug: "vfx-motion-graphics",
    title: "VFX & Motion Graphics",
    line: "The frame beyond the frame.",
    description:
      "VFX, motion graphics, titles and visual design. We build the images a camera alone cannot capture.",
    icon: "sparkles",
    image: "/media/work/crowd.jpg",
    alt: "A crowd under falling confetti and stage lights.",
    capabilities: ["VFX", "Motion graphics", "Titles", "Visual design"],
  },
  {
    index: "07",
    slug: "graphic-design",
    title: "Graphic Design",
    line: "Ideas, given a form you can see.",
    description:
      "Posters, branding, social graphics and visual identity. We shape the look of the Guild across print, screen and stage.",
    icon: "palette",
    image: "/media/work/projector.jpg",
    alt: "A vintage film projector casting a beam through smoke.",
    capabilities: ["Posters", "Branding", "Social graphics", "Typography"],
  },
];
