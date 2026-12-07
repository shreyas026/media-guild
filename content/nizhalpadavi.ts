export type EditionStatus = "documented" | "unrecorded";

export type Edition = {
  year: number;
  status: EditionStatus;
  date?: string;
  time?: string;
  venue?: string;
  theme?: string;
  format?: string;
  entry?: string;
  duration?: string;
  prize?: string;
  categories?: string[];
  jury?: string[];
  notes?: string[];
  source?: { label: string; href: string }[];
};

export const nizhalpadavi = {
  name: "Nizhalpadavi Awards",
  shortName: "Nizhalpadavi",
  line: "From shadow to spotlight.",
  description:
    "Media Guild's national-level short film festival, held inside KALAM at Sri Shakthi Institute of Engineering and Technology. Stories arrive as shadows; the screen gives them a body.",
  currentEdition: 2026,
  editions: [
    {
      year: 2019,
      status: "documented",
      format: "Short film competition at KALAM 2019",
      notes: [
        "Listed as part of KALAM 2019, with director Mu. Maran present for the short film competition.",
        "The earliest public record of Nizhalpadavi we can verify.",
      ],
      source: [
        {
          label: "KALAM 2019 festival listing",
          href: "https://knowafest.com/event/kalam-2019",
        },
      ],
    },
    {
      year: 2020,
      status: "documented",
      date: "06 Feb 2020",
      venue: "SIET, Coimbatore",
      format: "National level short film fest",
      entry: "₹300 per film",
      duration: "30 minutes maximum",
      prize: "₹25,000 cash prize",
      categories: [
        "Best Film",
        "Best Director",
        "Best Actor",
        "Best Editor",
        "Best Writer",
        "Best DOP",
        "Best Movie With Hidden Details and Layers",
      ],
      notes: [
        "Films had to be completed after 1 January 2014 and submitted by the rights holder.",
        "Full HD delivery; English subtitles mandatory for films not in Tamil.",
        "Shortlisted films were screened on 6 February 2020.",
        "Organised jointly by Computer Science & Engineering and Media Studies.",
      ],
      source: [
        {
          label: "Nizhalpadavi Awards 2020 — KnowAFest",
          href: "https://knowafest.com/event/nizhalpadavi-awards-2020",
        },
      ],
    },
    {
      year: 2021,
      status: "unrecorded",
      notes: ["No public record of an edition was found."],
    },
    {
      year: 2022,
      status: "unrecorded",
      notes: ["No public record of an edition was found."],
    },
    {
      year: 2023,
      status: "documented",
      date: "16 Mar 2023",
      venue: "SIET, Coimbatore",
      format: "Short film competition at KALAM 2023",
      prize: "₹15,000 cash prizes",
      source: [
        {
          label: "KALAM 2023 — KnowAFest",
          href: "https://knowafest.com/event/kalam-2023",
        },
      ],
    },
    {
      year: 2024,
      status: "documented",
      date: "26 Apr 2024",
      venue: "SIET, Coimbatore",
      format: "National short film contest at KALAM 2024",
      notes: ["Winner certificates; Media Studies department."],
      source: [
        {
          label: "Nizhalpadavi Awards 2024 — KnowAFest",
          href: "https://knowafest.com/event/nizhalpadavi-awards-2024",
        },
        {
          label: "Official rules post, April 2024",
          href: "https://www.instagram.com/p/C5sF-slyG7L/",
        },
      ],
    },
    {
      year: 2025,
      status: "documented",
      date: "21 Mar 2025",
      venue: "SIET, Coimbatore",
      format: "Short film contest at KALAM 2025",
      notes: [
        "Submission deadline: 19 March 2025.",
        "Certificates for winners; Media Studies department.",
        "The Guild published a public recap reel after the screening.",
      ],
      source: [
        {
          label: "Nizhalpadavi Awards 2025 — KnowAFest",
          href: "https://knowafest.com/event/nizhalpadavi-awards-2025",
        },
        {
          label: "Official rules post, March 2025",
          href: "https://www.instagram.com/p/DG4qhxJpqlm/",
        },
      ],
    },
    {
      year: 2026,
      status: "documented",
      date: "28 Feb 2026",
      time: "12:00 PM",
      venue: "SIET Auditorium",
      theme: "From Shadows to Spotlight",
      format: "National level short film fest at KALAM 2026",
      entry: "₹800 registration",
      duration: "30 minutes maximum",
      prize: "Cash prizes up to ₹40,000",
      categories: [
        "Best Film",
        "Best Director",
        "Best Actor",
        "Best Writer",
        "Best Editor",
        "Best DOP",
        "Best Music",
      ],
      jury: ["Kalaiarasan Thangavel — director, Aan Paavam Pollathathu"],
      notes: [
        "Submission deadline: 24 February 2026, 8:00 PM.",
        "The top eight films, selected by the jury, were screened that evening.",
        "Selected filmmakers received a screening invitation for the awards ceremony.",
      ],
      source: [
        {
          label: "Official 2026 announcement",
          href: "https://www.instagram.com/p/DUfvxJvkRJT/",
        },
        {
          label: "Jury announcement",
          href: "https://www.instagram.com/p/DVDIeo8Eupe/",
        },
      ],
    },
  ] satisfies Edition[],
};
