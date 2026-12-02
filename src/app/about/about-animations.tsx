"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Dedicated GSAP + ScrollTrigger choreography for the About Us page.
 */
export function AboutAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.querySelector<HTMLElement>(".milano-about");
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-hero-anim", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      const storyCopy = root.querySelector<HTMLElement>(".story-copy");
      const storyEyebrow = storyCopy?.querySelector<HTMLElement>(".eyebrow");
      const storyHeading = storyCopy?.querySelector<HTMLElement>("h2");
      const storyHighlight = storyHeading?.querySelector<HTMLElement>("em");
      const storyParagraphs = storyCopy?.querySelectorAll<HTMLElement>("p");
      const storyLink = storyCopy?.querySelector<HTMLElement>(".underlined-link");

      if (
        storyEyebrow &&
        storyHeading &&
        storyHighlight &&
        storyParagraphs &&
        storyLink
      ) {
        const storyTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: storyCopy,
            start: "top 82%",
            once: true,
          },
        });

        storyTimeline
          .from(storyEyebrow, {
            y: 12,
            opacity: 0,
            duration: 0.45,
            ease: "power2.out",
          })
          .from(
            storyHeading,
            {
              y: 24,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
            },
            "-=0.15",
          )
          .from(
            storyHighlight,
            {
              clipPath: "inset(0 100% 0 0)",
              duration: 0.8,
              ease: "power3.inOut",
            },
            "-=0.32",
          )
          .from(
            storyParagraphs,
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.12,
              ease: "power2.out",
            },
            "-=0.25",
          )
          .from(
            storyLink,
            {
              y: 8,
              opacity: 0,
              duration: 0.4,
              ease: "power2.out",
            },
            "-=0.1",
          );
      }

      const groups = gsap.utils.toArray<HTMLElement>("[data-anim-group]", root);
      groups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-anim-item]");
        if (!items.length) return;

        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return null;
}
