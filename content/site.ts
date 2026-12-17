export const site = {
  name: "Media Guild",
  shortName: "MG",
  college: "Sri Shakthi Institute of Engineering and Technology",
  collegeShort: "SIET",
  city: "Coimbatore",
  tagline: "The official media collective of SIET.",
  description:
    "Media Guild is the student media collective of Sri Shakthi Institute of Engineering and Technology, Coimbatore. Photography, videography, video editing, hosting, direction, VFX & motion graphics, and graphic design — home of the Nizhalpadavi Awards.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  year: 2026,
  email: {
    address: "hello@mediaguild.example",
    isPlaceholder: true,
  },
  address: {
    line1: "Sri Shakthi Nagar, L&T By-Pass Road",
    line2: "Chinniyampalayam Post",
    line3: "Coimbatore — 641062, Tamil Nadu, India",
  },
  social: {
    instagram: "https://www.instagram.com/media.guild_/",
    instagramLegacy: "https://www.instagram.com/media.guild/",
    youtube: "https://www.youtube.com/channel/UCHAxQu25xHy3UI0RTzTGVzg",
    college: "https://siet.ac.in",
    collegeInstagram: "https://www.instagram.com/life_at_srishakthi/",
    kalamInstagram: "https://www.instagram.com/siet_kalam_official/",
  },
} as const;

export const nav = [
  { id: "guild", number: "01", label: "The Guild" },
  { id: "creed", number: "02", label: "The Creed" },
  { id: "work", number: "03", label: "The Work" },
  { id: "nizhalpadavi", number: "04", label: "Nizhalpadavi" },
  { id: "people", number: "05", label: "The People" },
  { id: "mark", number: "06", label: "The Mark" },
  { id: "frame", number: "07", label: "Behind the Frame" },
  { id: "credits", number: "08", label: "End Credits" },
] as const;
