export type Film = {
  title: string;
  year: string;
  kind: string;
  note: string;
  href: string;
  image: string;
  alt: string;
};

/**
 * Titles verified on the Media Guild YouTube channel.
 * Individual watch links are not published here until video IDs are confirmed.
 */
export const films: Film[] = [
  {
    title: "NINAIVUGAL",
    year: "2015—2019",
    kind: "Batch film",
    note: "A batch remembers, in moving images.",
    href: "https://www.youtube.com/channel/UCHAxQu25xHy3UI0RTzTGVzg",
    image: "/media/work/cinema.jpg",
    alt: "Rows of empty red cinema seats fading into darkness.",
  },
  {
    title: "IF WE COULD TELL A STORY…",
    year: "Archive",
    kind: "Narrative short",
    note: "The Guild's argument for fiction.",
    href: "https://www.youtube.com/channel/UCHAxQu25xHy3UI0RTzTGVzg",
    image: "/media/texture/reels-negative.jpg",
    alt: "35mm film reels and strips arranged on a pale surface.",
  },
  {
    title: "MG DAY CELEBRATION",
    year: "Archive",
    kind: "Documentation",
    note: "One day, held on tape.",
    href: "https://www.youtube.com/channel/UCHAxQu25xHy3UI0RTzTGVzg",
    image: "/media/work/crowd.jpg",
    alt: "Confetti falling over a dark stage crowd.",
  },
  {
    title: "MG SPOTLIGHT — WOMEN'S DAY",
    year: "2019—2020",
    kind: "Spotlight series",
    note: "A series with its own point of view.",
    href: "https://www.youtube.com/channel/UCHAxQu25xHy3UI0RTzTGVzg",
    image: "/media/bts/music.jpg",
    alt: "A warm music room with instruments and a microphone.",
  },
];
