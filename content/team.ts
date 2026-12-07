export type Seat = {
  index: string;
  role: string;
  department: string;
  description: string;
  persona: string;
  /** Add a verified name here when the roster is signed off. */
  person?: { name: string; credit?: string };
};

/**
 * Role-first roster. No names or faces are invented.
 * Replace with verified profiles once the Guild signs off on the current team.
 */
export const seats: Seat[] = [
  {
    index: "01",
    role: "Direction",
    department: "Story & Production",
    description:
      "Holds the film in their head before it exists anywhere else. Sets the tone, protects the story, calls the cut.",
    persona:
      "The one who sees the whole film before a single frame exists.",
  },
  {
    index: "02",
    role: "Cinematography",
    department: "Camera & Light",
    description:
      "Translates a sentence into a frame. Chooses the lens, shapes the light, decides what the audience is allowed to see.",
    persona:
      "The one who decides what the light is allowed to touch.",
  },
  {
    index: "03",
    role: "Editing",
    department: "Post-Production",
    description:
      "Finds the film inside the footage. Builds rhythm, removes noise, and knows exactly when to hold a shot.",
    persona:
      "The one who finds the film hiding inside the footage.",
  },
  {
    index: "04",
    role: "Sound",
    department: "Sound & Music",
    description:
      "Builds the room the audience cannot see. Location sound, music, voice and the silence between them.",
    persona:
      "The one who builds the room you cannot see.",
  },
  {
    index: "05",
    role: "Writing",
    department: "Story",
    description:
      "Starts everything with a page. Loglines, scripts, treatments, subtitles and the argument for why this story matters.",
    persona:
      "The one who starts the argument on paper.",
  },
  {
    index: "06",
    role: "Design",
    department: "Art & Identity",
    description:
      "Makes the work recognisable before it is played. Posters, titles, thumbnails, social cuts and the Guild's visual voice.",
    persona:
      "The one who makes you look before you press play.",
  },
  {
    index: "07",
    role: "Production",
    department: "Operations",
    description:
      "Owns the schedule, the set, the permissions and the calm. Every frame on screen is backed by a hundred decisions off it.",
    persona:
      "The one who keeps the whole room standing.",
  },
];

export const rosterNote =
  "The Guild is a student collective. Names and portraits are published only with consent. Until the current roster is signed off, this page stays organised by the work itself.";
