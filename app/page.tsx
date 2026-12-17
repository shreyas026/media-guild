import { Suspense } from "react";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Intro } from "@/components/layout/intro";
import { Cursor } from "@/components/layout/cursor";
import { Grain } from "@/components/layout/grain";
import { Header } from "@/components/layout/header";
import { MemberPortalLink } from "@/components/layout/member-portal-link";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { Hero } from "@/components/sections/hero";
import { Reel } from "@/components/sections/reel";
import { Guild } from "@/components/sections/guild";
import { Creed } from "@/components/sections/creed";
import { Work } from "@/components/sections/work";
import { Nizhalpadavi } from "@/components/sections/nizhalpadavi";
import { People } from "@/components/sections/people";
import { Mark } from "@/components/sections/mark";
import { Frame } from "@/components/sections/frame";
import { Credits } from "@/components/sections/credits";

export default function Home() {
  return (
    <SmoothScroll>
      <Grain />
      <Cursor />
      <Intro />
      <Header
        portal={
          <Suspense fallback={null}>
            <MemberPortalLink />
          </Suspense>
        }
      />
      <ScrollProgress />

      <main id="main">
        <Hero />
        <Reel />
        <Guild />
        <Creed />
        <Work />
        <Nizhalpadavi />
        <People />
        <Mark />
        <Frame />
        <Credits />
      </main>
    </SmoothScroll>
  );
}
