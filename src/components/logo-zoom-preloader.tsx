"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function LogoZoomPreloader() {
  const [isVisible, setIsVisible] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(false);
      return;
    }

    const leaveTimer = window.setTimeout(() => setIsLeaving(true), 900);
    const removeTimer = window.setTimeout(() => setIsVisible(false), 1260);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`mf-logo-preloader${isLeaving ? " is-leaving" : ""}`}
      role="status"
      aria-label="Loading Milano Foods"
    >
      <div className="mf-logo-preloader-mark">
        <span className="mf-logo-preloader-aura" aria-hidden="true" />
        <span className="mf-logo-preloader-glow" aria-hidden="true" />
        <span className="mf-logo-preloader-orbit mf-logo-preloader-orbit-inner" aria-hidden="true" />
        <span className="mf-logo-preloader-orbit mf-logo-preloader-orbit-outer" aria-hidden="true" />
        <Image
          src="/images/milanologo.png"
          alt=""
          width={264}
          height={84}
          priority
          className="mf-logo-preloader-image"
        />
        <span className="mf-logo-preloader-sheen" aria-hidden="true" />
      </div>
      <span className="mf-logo-preloader-progress" aria-hidden="true">
        <span />
      </span>
    </div>
  );
}
