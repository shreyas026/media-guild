// Public People showcase data.
// Portraits are optimized derivatives of the raw images/ folder; register
// numbers, phone numbers, sections and contact details are intentionally absent.
// Office and co-office roles follow the 2026 roster tiers and domain names.
// Guild staff (Krithika and Thousiff) are published as Faculty Coordinators.

export type Person = {
  slug: string;
  name: string;
  role: string;
  domain?: string;
  image: string;
};

const portrait = (slug: string) => `/media/people/2026/${slug}.webp`;

export const leadership: Person[] = [
  {
    slug: "sachin",
    name: "Sachin",
    role: "President",
    image: portrait("sachin"),
  },
  {
    slug: "tg-pravin",
    name: "TG Pravin",
    role: "Secretary",
    image: portrait("tg-pravin"),
  },
  {
    slug: "krithika",
    name: "Krithika",
    role: "Faculty Coordinator",
    image: portrait("krithika"),
  },
  {
    slug: "thousiff",
    name: "Thousiff",
    role: "Faculty Coordinator",
    image: portrait("thousiff"),
  },
];

export const bearers: Person[] = [
  // Office bearers
  {
    slug: "ajay-s",
    name: "Ajay S.",
    role: "Office Bearer",
    domain: "Video Editing",
    image: portrait("ajay-s"),
  },
  {
    slug: "alphin-joel-s",
    name: "Alphin Joel S.",
    role: "Office Bearer",
    domain: "Video Editing",
    image: portrait("alphin-joel-s"),
  },
  {
    slug: "dhanush-p",
    name: "Dhanush P.",
    role: "Office Bearer",
    domain: "VFX & Motion Graphics",
    image: portrait("dhanush-p"),
  },
  {
    slug: "sahira-fathima",
    name: "I. Sahira Fathima",
    role: "Office Bearer",
    domain: "Photography",
    image: portrait("sahira-fathima"),
  },
  {
    slug: "iliyas-j",
    name: "Iliyas J.",
    role: "Office Bearer",
    domain: "Direction",
    image: portrait("iliyas-j"),
  },
  {
    slug: "kishore-vedhupillai-ja",
    name: "Kishore Vedhupillai J. A.",
    role: "Office Bearer",
    domain: "Graphic Design",
    image: portrait("kishore-vedhupillai-ja"),
  },
  {
    slug: "lithiksaa-vs",
    name: "Lithiksaa V.S.",
    role: "Office Bearer",
    domain: "Hosting",
    image: portrait("lithiksaa-vs"),
  },
  {
    slug: "mathan-prasath-s",
    name: "Mathan Prasath S.",
    role: "Office Bearer",
    domain: "Graphic Design",
    image: portrait("mathan-prasath-s"),
  },
  {
    slug: "praveen-nm",
    name: "Praveen N. M.",
    role: "Office Bearer",
    domain: "Photography",
    image: portrait("praveen-nm"),
  },
  {
    slug: "reshma",
    name: "Reshma",
    role: "Office Bearer",
    domain: "Videography",
    image: portrait("reshma"),
  },
  {
    slug: "vikash",
    name: "Vikash",
    role: "Office Bearer",
    domain: "Videography",
    image: portrait("vikash"),
  },

  // Co-office bearers
  {
    slug: "jesindha",
    name: "Jesindha",
    role: "Co-Office Bearer",
    domain: "Videography",
    image: portrait("jesindha"),
  },
  {
    slug: "kv-vikasini",
    name: "K.V. Vikasini",
    role: "Co-Office Bearer",
    domain: "Photography",
    image: portrait("kv-vikasini"),
  },
  {
    slug: "kavin-kalasthiri-m",
    name: "Kavin Kalasthiri M.",
    role: "Co-Office Bearer",
    domain: "Direction",
    image: portrait("kavin-kalasthiri-m"),
  },
  {
    slug: "mithran-b",
    name: "Mithran B.",
    role: "Co-Office Bearer",
    domain: "Graphic Design",
    image: portrait("mithran-b"),
  },
  {
    slug: "praneshwaran",
    name: "Praneshwaran",
    role: "Co-Office Bearer",
    domain: "Videography",
    image: portrait("praneshwaran"),
  },
  {
    slug: "sarvesh-b",
    name: "Sarvesh B.",
    role: "Co-Office Bearer",
    domain: "Video Editing",
    image: portrait("sarvesh-b"),
  },
  {
    slug: "sharvesh-r",
    name: "Sharvesh R.",
    role: "Co-Office Bearer",
    domain: "Photography",
    image: portrait("sharvesh-r"),
  },
  {
    slug: "sraen-sm",
    name: "Sraen S. M.",
    role: "Co-Office Bearer",
    domain: "Direction",
    image: portrait("sraen-sm"),
  },
  {
    slug: "srinithi",
    name: "Srinithi",
    role: "Co-Office Bearer",
    domain: "Hosting",
    image: portrait("srinithi"),
  },
  {
    slug: "varshini-sree-v",
    name: "Varshini Sree V.",
    role: "Co-Office Bearer",
    domain: "Hosting",
    image: portrait("varshini-sree-v"),
  },
  {
    slug: "yuvasree-sa",
    name: "Yuvasree S.A.",
    role: "Co-Office Bearer",
    domain: "Video Editing",
    image: portrait("yuvasree-sa"),
  },
];

export const people = [...leadership, ...bearers];
