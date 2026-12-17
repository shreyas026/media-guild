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
      "Holds the film in their head before it exists anywhere else. Shapes the story, plans the shot, protects the tone and calls the cut.",
    persona:
      "The one who sees the whole film before a single frame exists.",
  },
  {
    index: "02",
    role: "Videography",
    department: "Camera & Light",
    description:
      "Translates a sentence into a frame. Chooses the lens, shapes the light, decides what the audience is allowed to see.",
    persona:
      "The one who decides what the light is allowed to touch.",
  },
  {
    index: "03",
    role: "Photography",
    department: "Stills & Archive",
    description:
      "Catches the frame that survives the applause. Covers events, portraits and the institutional archive one decisive moment at a time.",
    persona:
      "The one who finds the moment everyone else walked past.",
  },
  {
    index: "04",
    role: "Video Editing",
    department: "Post-Production",
    description:
      "Finds the film inside the footage. Builds rhythm, removes noise, and knows exactly when to hold a shot.",
    persona:
      "The one who finds the film hiding inside the footage.",
  },
  {
    index: "05",
    role: "Hosting",
    department: "Stage & Voice",
    description:
      "Holds the room. Anchors the evening, asks the next question and gives the work a voice in front of an audience.",
    persona:
      "The one who makes the room lean in.",
  },
  {
    index: "06",
    role: "VFX & Motion Graphics",
    department: "Art & Motion",
    description:
      "Builds what the camera cannot see. VFX, motion graphics, titles and visual design that carry the Guild's stories further.",
    persona:
      "The one who makes the impossible look effortless.",
  },
  {
    index: "07",
    role: "Graphic Design",
    department: "Design & Identity",
    description:
      "Gives the Guild its visual voice. Posters, branding, social graphics and typography that make every piece feel like it belongs to one collective.",
    persona:
      "The one who makes an idea visible before the first frame is shot.",
  },
];

export const rosterNote =
  "The Guild is a student collective. Names and portraits are published only with consent. Until the current roster is signed off, this page stays organised by the work itself.";
