"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial GSAP + ScrollTrigger choreography for About Us.
 * Uses intentional entrance + scroll-driven parallax (no infinite AI loops).
 */
export function AboutAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.querySelector<HTMLElement>(".milano-about");
    if (!root) return;

    const ctx = gsap.context(() => {
      // Crisp one-time hero copy stagger
      gsap.from(".about-hero-anim", {
        y: 28,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // Stagger the real product packshots into a single floating still life.
      const productScene = root.querySelector<HTMLElement>(".hero-product-scene");
      if (productScene) {
        const layers = productScene.querySelectorAll<HTMLElement>(".hero-bottle-layer");
        const caption = productScene.querySelector<HTMLElement>(".hero-scene-caption");

        const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (layers.length) {
          introTl.from(
            layers,
            {
              y: 42,
              scale: 0.94,
              opacity: 0,
              duration: 0.75,
              stagger: 0.1,
              clearProps: "opacity",
            },
            "-=0.35",
          );
        }
        if (caption) {
          introTl.from(caption, { y: 10, opacity: 0, duration: 0.4 }, "-=0.3");
        }

        // Scroll-driven depth parallax on the product trio when scrolling past hero
        if (layers.length === 3) {
          gsap.to(layers[0], {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
          gsap.to(layers[1], {
            y: -42,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
          gsap.to(layers[2], {
            y: -22,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
        }
      }

      // Proof points scroll count-up (runs once when entering view)
      const counters = root.querySelectorAll<HTMLElement>("[data-count-to]");
      counters.forEach((el) => {
        const targetVal = Number(el.dataset.countTo || 0);
        if (!Number.isFinite(targetVal) || targetVal <= 0) return;
        const prefix = el.dataset.countPrefix ?? "";
        const suffix = el.dataset.countSuffix ?? "";
        const startVal = targetVal >= 2000 ? targetVal - 6 : 0;
        const counterObj = { val: startVal };

        gsap.to(counterObj, {
          val: targetVal,
          duration: 1.25,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el.closest(".proof-points") || el,
            start: "top 92%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(counterObj.val)}${suffix}`;
          },
        });
      });

      const storyCopy = root.querySelector<HTMLElement>(".story-copy");
      const storyEyebrow = storyCopy?.querySelector<HTMLElement>(".story-eyebrow");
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
            clipPath: "inset(0 100% 0 0)",
            opacity: 0,
            letterSpacing: "0.35em",
            duration: 0.65,
            ease: "power3.out",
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

      // Purpose & Standards section choreography
      const purposeSection = root.querySelector<HTMLElement>(".mission-credentials");
      if (purposeSection) {
        const headerLeft = purposeSection.querySelector<HTMLElement>(".mission-header-left");
        const headerRight = purposeSection.querySelector<HTMLElement>(".mission-header-right");
        const roadmapFill = purposeSection.querySelector<HTMLElement>(".mission-roadmap-fill");
        const goalRows = purposeSection.querySelectorAll<HTMLElement>(".mission-goal-row");
        const vault = purposeSection.querySelector<HTMLElement>(".credentials-vault");

        if (headerLeft || headerRight) {
          gsap.from([headerLeft, headerRight].filter(Boolean), {
            y: 30,
            opacity: 0,
            duration: 0.72,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: purposeSection,
              start: "top 86%",
              once: true,
            },
          });
        }

        if (roadmapFill) {
          gsap.fromTo(
            roadmapFill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".mission-roadmap",
                start: "top 82%",
                end: "bottom 65%",
                scrub: 0.5,
              },
            },
          );
        }

        if (goalRows.length) {
          gsap.from(goalRows, {
            x: -24,
            opacity: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: ".mission-roadmap",
              start: "top 84%",
              once: true,
            },
          });
        }

        if (vault) {
          gsap.from(vault, {
            y: 36,
            scale: 0.96,
            opacity: 0,
            duration: 0.78,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: vault,
              start: "top 88%",
              once: true,
            },
          });
        }
      }

      const groups = gsap.utils.toArray<HTMLElement>("[data-anim-group]", root);
      groups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-anim-item]");
        if (!items.length) return;

        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return null;
}
