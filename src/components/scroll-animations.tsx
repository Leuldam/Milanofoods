"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HEADING_SELECTOR = [
  ".mf-corp-sec-head",
  ".category-circle-head",
  ".category-showcase-head",
  ".mf-catalog-header",
  ".mf-recipes-header",
  ".mf-cart-header",
  ".contact-redesign-heading",
  ".mf-partners-heading",
  ".page-hero .wrap",
  ".section-heading",
  ".mf-reviews-hero-copy",
  ".mf-reviews-toolbar",
  ".mf-reviews-submit-intro",
  ".info-page-hero .wrap",
  ".section-head",
  ".mf-recipe-category-pills",
  ".mf-recipe-story-copy",
  ".mf-recipe-related-heading",
].join(", ");

const CARD_BATCH_SELECTOR = [
  ".category-circle-item",
  ".mf-pcard",
  ".mf-pillar-card",
  ".mf-home-review-card",
  ".mf-promise-card",
  ".mf-recipe-card",
  ".mf-recipe-ingredients-card",
  ".mf-recipe-method-card",
  ".mf-recipe-story-media",
  ".info-card",
  ".value-card",
  ".audience-card",
  ".contact-method",
  ".mf-reviews-score-card",
  ".mf-reviews-form-card",
  ".footer-grid > div",
].join(", ");

const PARALLAX_SELECTOR = [
  ".mf-promise-cta",
  ".mf-reviews-score-card",
  ".mf-recipe-hero",
  ".mf-lux-visual",
].join(", ");

export function ScrollAnimations() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animated = new WeakSet<Element>();

    const ctx = gsap.context(() => {
      const bindKineticReveals = () => {
        const sections = Array.from(
          document.querySelectorAll<HTMLElement>("main section"),
        ).filter((section) => {
          const isHomePartnerCarousel = section.matches(".mf-home-partners-section");
          const hasCustomAnimation = section.closest('[data-custom-animate="true"]');

          return (
            !animated.has(section) &&
            !section.parentElement?.closest("section") &&
            (!hasCustomAnimation || isHomePartnerCarousel)
          );
        });

        for (const section of sections) {
          animated.add(section);
          if (section.getBoundingClientRect().bottom < 0) continue;

          gsap.fromTo(
            section,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.15,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: section,
                start: "top 90%",
                once: true,
              },
            },
          );
        }

        // 1. Bold kinetic section header reveals
        const headings = Array.from(document.querySelectorAll<HTMLElement>(HEADING_SELECTOR)).filter(
          (el) => !animated.has(el) && !el.closest('[data-custom-animate="true"]'),
        );

        for (const heading of headings) {
          animated.add(heading);
          const rect = heading.getBoundingClientRect();
          if (rect.bottom < 0) continue;

          gsap.fromTo(
            heading,
            {
              y: 54,
              scale: 0.96,
              opacity: 0,
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 1.2,
              ease: "expo.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: heading,
                start: "top 92%",
                once: true,
              },
            },
          );
        }

        // 2. High-energy cascading card & grid entrances
        const cards = Array.from(document.querySelectorAll<HTMLElement>(CARD_BATCH_SELECTOR)).filter(
          (el) => !animated.has(el) && !el.closest('[data-custom-animate="true"]'),
        );

        if (cards.length > 0) {
          cards.forEach((c) => animated.add(c));

          const belowFoldCards = cards.filter(
            (c) => c.getBoundingClientRect().top > window.innerHeight * 0.94,
          );
          if (belowFoldCards.length > 0) {
            gsap.set(belowFoldCards, { opacity: 0, y: 68, scale: 0.86 });
          }

          ScrollTrigger.batch(cards, {
            start: "top 93%",
            once: true,
            onEnter: (batch) => {
              gsap.fromTo(
                batch,
                {
                  y: 68,
                  scale: 0.86,
                  opacity: 0,
                },
                {
                  y: 0,
                  scale: 1,
                  opacity: 1,
                  duration: 1.15,
                  stagger: { each: 0.1, from: "start" },
                  ease: "power4.out",
                  overwrite: true,
                  clearProps: "transform,opacity",
                },
              );
            },
          });
        }

        // 3. Smooth scroll-scrubbed depth parallax on feature banners
        const parallaxNodes = Array.from(
          document.querySelectorAll<HTMLElement>(PARALLAX_SELECTOR),
        ).filter((el) => !el.dataset.mfParallaxBound);

        for (const node of parallaxNodes) {
          node.dataset.mfParallaxBound = "true";
          gsap.fromTo(
            node,
            { y: 28, scale: 0.88 },
            {
              y: -18,
              scale: 1.12,
              ease: "none",
              scrollTrigger: {
                trigger: node,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.4,
              },
            },
          );
        }
      };

      const rafId = window.requestAnimationFrame(() => {
        bindKineticReveals();
        ScrollTrigger.refresh();
      });

      let debounceTimer: number | null = null;
      const mutationObserver = new MutationObserver(() => {
        if (debounceTimer !== null) window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(() => {
          bindKineticReveals();
          ScrollTrigger.refresh();
        }, 120);
      });

      const mainEl = document.querySelector("main");
      if (mainEl) {
        mutationObserver.observe(mainEl, { childList: true, subtree: true });
      }

      return () => {
        window.cancelAnimationFrame(rafId);
        if (debounceTimer !== null) window.clearTimeout(debounceTimer);
        mutationObserver.disconnect();
      };
    });

    return () => {
      ctx.revert();
    };
  }, [pathname]);

  return <div ref={progressRef} className="mf-scroll-progress" aria-hidden="true" />;
}
