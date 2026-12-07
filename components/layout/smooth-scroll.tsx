"use client";

import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";

type ScrollAPI = {
  scrollTo: (target: string | number, offset?: number) => void;
};

const ScrollContext = createContext<ScrollAPI | null>(null);

export function useSmoothScroll() {
  const context = useContext(ScrollContext);

  if (!context) {
    return {
      scrollTo: (target: string | number, offset = 0) => {
        if (typeof target === "number") {
          window.scrollTo({ top: target + offset, behavior: "smooth" });
          return;
        }
        const element = document.querySelector(target);
        if (!(element instanceof HTMLElement)) return;
        const top =
          element.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: "smooth" });
      },
    } satisfies ScrollAPI;
  }

  return context;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      ScrollTrigger.refresh();
      return;
    }

    const instance = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    lenisRef.current = instance;
    instance.on("scroll", ScrollTrigger.update);

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __lenis?: Lenis }).__lenis = instance;
    }

    const raf = (time: number) => {
      instance.raf(time * 1000);
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      instance.destroy();
      lenisRef.current = null;
      if (process.env.NODE_ENV !== "production") {
        delete (window as unknown as { __lenis?: Lenis }).__lenis;
      }
    };
  }, [reduced]);

  const scrollTo = useCallback(
    (target: string | number, offset = -72) => {
      const lenis = lenisRef.current;

      if (typeof target === "number") {
        if (lenis) {
          lenis.scrollTo(target, { offset, duration: 1.4 });
        } else {
          window.scrollTo({ top: target + offset, behavior: "smooth" });
        }
        return;
      }

      const element = document.querySelector(target);
      if (!(element instanceof HTMLElement)) return;

      if (lenis) {
        lenis.scrollTo(element, { offset, duration: 1.5 });
      } else {
        const top =
          element.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: "smooth" });
      }
    },
    [],
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      const element = document.querySelector(hash);
      if (!(element instanceof HTMLElement)) return;

      event.preventDefault();
      scrollTo(hash);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [scrollTo]);

  return (
    <ScrollContext.Provider value={{ scrollTo }}>
      {children}
    </ScrollContext.Provider>
  );
}
