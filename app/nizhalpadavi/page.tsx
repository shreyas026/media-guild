import { Suspense } from "react";
import type { Metadata } from "next";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Grain } from "@/components/layout/grain";
import { Cursor } from "@/components/layout/cursor";
import { MemberPortalLink } from "@/components/layout/member-portal-link";
import { NizhalpadaviNav } from "@/components/nizhalpadavi/nav";
import { NizhalpadaviHero } from "@/components/nizhalpadavi/hero";
import { Name } from "@/components/nizhalpadavi/name";
import { Archive } from "@/components/nizhalpadavi/archive";
import { Evening } from "@/components/nizhalpadavi/evening";
import { Entries } from "@/components/nizhalpadavi/entries";
import { nizhalpadavi } from "@/content/nizhalpadavi";

export const metadata: Metadata = {
  title: "Nizhalpadavi Awards — Archive 2019—2026",
  description:
    "Every recorded edition of Nizhalpadavi, Media Guild's national-level short film festival at SIET Coimbatore — dates, themes, jury, categories and prize money, with the unrecorded years left visibly empty.",
  alternates: { canonical: "/nizhalpadavi" },
  openGraph: {
    title: "Nizhalpadavi Awards — Archive 2019—2026",
    description:
      "The national-level short film festival of SIET, Coimbatore. From shadow to spotlight.",
    url: "/nizhalpadavi",
    images: [
      {
        url: "/media/nizhalpadavi/auditorium.jpg",
        width: 2200,
        height: 1240,
        alt: "Rows of empty cinema seats in a dark auditorium.",
      },
    ],
  },
};

export default function NizhalpadaviPage() {
  return (
    <SmoothScroll>
      <Grain />
      <Cursor />
      <NizhalpadaviNav
        portal={
          <Suspense fallback={null}>
            <MemberPortalLink variant="nav" />
          </Suspense>
        }
      />

      <main id="main">
        <span id="top" />
        <NizhalpadaviHero />
        <Name />
        <Archive editions={nizhalpadavi.editions} />
        <Evening />
        <Entries />
      </main>
    </SmoothScroll>
  );
}
