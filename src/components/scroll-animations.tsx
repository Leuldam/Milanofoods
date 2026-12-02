"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";

const REVEAL_SELECTOR = [
  "main section",
  ".category-circle-item",
  ".mf-pcard",
  ".mf-recipe-card",
  ".mf-recipe-hero",
  ".mf-recipe-ingredients-card",
  ".mf-recipe-method-card",
  ".about-value-card",
  ".about-customer-card",
  ".about-city",
  ".contact-method",
  ".footer-grid > div",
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
    const pendingBatch: Element[] = [];
    let batchTimer: number | null = null;

    const flushBatch = () => {
      batchTimer = null;
      if (pendingBatch.length === 0) return;
      const targets = pendingBatch.splice(0, pendingBatch.length);
      gsap.fromTo(
        targets,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          observer.unobserve(el);
          if (animated.has(el)) continue;
          animated.add(el);
          pendingBatch.push(el);
        }
        if (pendingBatch.length > 0 && batchTimer === null) {
          batchTimer = window.requestAnimationFrame(flushBatch);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
    );

    const registerElements = () => {
      const nodes = document.querySelectorAll(REVEAL_SELECTOR);
      nodes.forEach((node) => {
        if (animated.has(node)) return;
        if (node.closest('[data-custom-animate="true"]')) return;
        const rect = node.getBoundingClientRect();
        // Keep elements already above the fold visible immediately without flicker
        if (rect.bottom < 0) {
          animated.add(node);
          return;
        }
        if (rect.top > window.innerHeight * 0.95) {
          (node as HTMLElement).style.opacity = "0";
        }
        observer.observe(node);
      });
    };

    const initFrame = window.requestAnimationFrame(registerElements);
    const mutationObserver = new MutationObserver(() => {
      registerElements();
    });
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      window.cancelAnimationFrame(initFrame);
      if (batchTimer !== null) window.cancelAnimationFrame(batchTimer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return <div ref={progressRef} className="mf-scroll-progress" aria-hidden="true" />;
}
