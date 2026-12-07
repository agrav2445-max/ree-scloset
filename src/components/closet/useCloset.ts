import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function useCloset(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    document.body.classList.add("closet-body");
    const el = root.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 860px)").matches;

    if (!el || reduced) {
      return () => document.body.classList.remove("closet-body");
    }

    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    if (!mobile) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      const wall = el.querySelector(".hero");
      const title = el.querySelector(".hero-title");
      const rail = el.querySelector(".rail");
      if (wall && title) {
        gsap.to(title, {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: wall, start: "top top", end: "bottom top", scrub: true },
        });
      }
      if (wall && rail) {
        gsap.to(rail, {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: wall, start: "top top", end: "bottom top", scrub: true },
        });
      }

      const gown = el.querySelector(".case-photo img");
      if (gown) {
        gsap.fromTo(
          gown,
          { scale: 1.02 },
          {
            scale: 1.14,
            ease: "none",
            scrollTrigger: {
              trigger: ".case",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    }, el);

    return () => {
      ctx.revert();
      lenis?.destroy();
      gsap.ticker.remove(tick);
      document.body.classList.remove("closet-body");
      document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped");
      document.body.style.removeProperty("overflow");
      document.documentElement.style.removeProperty("overflow");
    };
  }, [root]);
}
