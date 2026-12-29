"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function LandingScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const hero = document.querySelector("[data-hero-copy]");
      const preview = document.querySelector("[data-hero-preview]");
      if (hero) {
        gsap.fromTo(
          hero,
          { y: 0, opacity: 1 },
          {
            y: -36,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.4,
            },
          },
        );
      }
      if (preview) {
        gsap.fromTo(
          preview,
          { y: 28, opacity: 1 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: preview,
              start: "top 90%",
              end: "top 45%",
              scrub: 0.5,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-scroll-section]").forEach((section) => {
        gsap.fromTo(
          section,
          { y: 32, opacity: 0.72 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      context.revert();
    };
  }, []);

  return null;
}
