export type Division = {
  index: string;
  slug: string;
  title: string;
  line: string;
  description: string;
  icon: "film" | "aperture" | "camera" | "scissors" | "sound" | "pen" | "broadcast";
  image: string;
  alt: string;
  capabilities: string[];
};

/**
 * Practice areas derived from the Guild's published work.
 * These are creative disciplines, not an official organisational chart.
 */
export const divisions: Division[] = [
  {
    index: "01",
    slug: "film-direction",
    title: "Film & Direction",
    line: "From first logline to final export.",
    description:
      "Short films, festival entries and brand pieces. We build the story, the shot list and the room around it, then direct it into existence.",
    icon: "film",
    image: "/media/work/clapper.jpg",
    alt: "A clapperboard held against a bright sky, photographed from behind.",
    capabilities: ["Short films", "Direction", "Production", "Festival entries"],
  },
  {
    index: "02",
    slug: "cinematography",
    title: "Cinematography",
    line: "Light is the first language.",
    description:
      "Lenses, movement and available light. We shoot in corridors, courtyards, classrooms and anywhere else a frame decides to live.",
    icon: "aperture",
    image: "/media/work/gimbal.jpg",
    alt: "A cinema camera stabiliser isolated against a black background.",
    capabilities: ["Camera", "Lighting", "Grip", "Colour"],
  },
  {
    index: "03",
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
    index: "04",
    slug: "editing-post",
    title: "Editing & Post",
    line: "The story is rewritten in the timeline.",
    description:
      "Assembly, rhythm, colour and titles. We find the film inside the footage and cut everything that stands in its way.",
    icon: "scissors",
    image: "/media/work/edit.jpg",
    alt: "A laptop in magenta and blue light, screen glowing in the dark.",
    capabilities: ["Edit", "Colour", "Titles", "Delivery"],
  },
  {
    index: "05",
    slug: "sound-music",
    title: "Sound & Music",
    line: "The half of cinema you feel first.",
    description:
      "Location sound, music, voice and mix. We treat the soundtrack as another camera: it decides where the audience looks.",
    icon: "sound",
    image: "/media/work/sound.jpg",
    alt: "A music room with guitars, keyboards and warm window light.",
    capabilities: ["Location sound", "Score", "Voice", "Mix"],
  },
  {
    index: "06",
    slug: "writing-story",
    title: "Writing & Story",
    line: "Structure first. Poetry second.",
    description:
      "Scripts, treatments, voiceover and subtitles. Every strong frame begins as a sentence somebody refused to leave alone.",
    icon: "pen",
    image: "/media/work/projector.jpg",
    alt: "A vintage film projector casting a beam through smoke.",
    capabilities: ["Screenwriting", "Treatments", "Subtitles", "Copy"],
  },
  {
    index: "07",
    slug: "design-broadcast",
    title: "Design & Broadcast",
    line: "The Guild's voice outside the frame.",
    description:
      "Posters, social cuts, title design, event screens and live coverage. We carry the story from the edit suite to the audience.",
    icon: "broadcast",
    image: "/media/work/stage.jpg",
    alt: "Performers silhouetted against a deep red stage curtain.",
    capabilities: ["Posters", "Social", "Live coverage", "Screens"],
  },
];
