import type { Metadata, Viewport } from "next";
import {
  Anton,
  Instrument_Serif,
  Inter_Tight,
  JetBrains_Mono,
} from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const inter = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Media Guild — Media Collective & Nizhalpadavi | SIET",
    template: "%s — Media Guild",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Media Guild",
    "Sri Shakthi Institute of Engineering and Technology",
    "SIET",
    "Nizhalpadavi Awards",
    "student film festival",
    "Coimbatore",
    "short film",
    "media club",
    "photography",
    "videography",
    "video editing",
    "hosting",
    "direction",
    "VFX",
    "motion graphics",
    "graphic design",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title: "Media Guild — Media Collective & Nizhalpadavi",
    description: site.description,
    images: [
      {
        url: "/media/hero/projector.jpg",
        width: 2400,
        height: 1180,
        alt: "A vintage film projector casting a beam through smoke.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Media Guild — Media Collective & Nizhalpadavi",
    description: site.description,
    images: ["/media/hero/projector.jpg"],
  },
  icons: {
    icon: [{ url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: "/brand/apple-icon-180.png",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05070D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// Decide before first paint whether the title sequence should be on screen.
// This avoids a flash of the overlay on repeat visits and keeps the intro's
// first frame clean while React hydrates.
const introBoot = `(function(){var d=document.documentElement;if(location.pathname!=="/"){d.dataset.intro="seen";return}try{var s=sessionStorage.getItem("mg-intro-played")==="1",r=new URLSearchParams(location.search).has("intro"),m=matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.intro=m||(s&&!r)?"seen":"playing"}catch(e){d.dataset.intro="playing"}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${anton.variable} ${instrument.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body className="bg-ink text-bone">
        <script dangerouslySetInnerHTML={{ __html: introBoot }} />
        <noscript>
          <style>{`.intro-root{display:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
