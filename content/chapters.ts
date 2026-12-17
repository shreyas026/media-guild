export type Chapter = {
  id: string;
  number: string;
  title: string;
  kicker: string;
  timecode: string;
};

export const chapters: Chapter[] = [
  {
    id: "guild",
    number: "01",
    title: "The Guild",
    kicker: "Who is behind the frame",
    timecode: "00:01:12",
  },
  {
    id: "creed",
    number: "02",
    title: "The Creed",
    kicker: "Follow your passion",
    timecode: "00:07:26",
  },
  {
    id: "work",
    number: "03",
    title: "The Work",
    kicker: "Seven ways to tell a story",
    timecode: "00:14:38",
  },
  {
    id: "nizhalpadavi",
    number: "04",
    title: "Nizhalpadavi",
    kicker: "From shadow to spotlight",
    timecode: "00:31:05",
  },
  {
    id: "people",
    number: "05",
    title: "The People",
    kicker: "Seven domains, one room",
    timecode: "00:46:12",
  },
  {
    id: "mark",
    number: "06",
    title: "The Mark",
    kicker: "One mark, two cuts",
    timecode: "00:58:03",
  },
  {
    id: "frame",
    number: "07",
    title: "Behind the Frame",
    kicker: "How the cut is made",
    timecode: "01:06:44",
  },
  {
    id: "credits",
    number: "08",
    title: "End Credits",
    kicker: "Bring us a story",
    timecode: "01:24:09",
  },
];
