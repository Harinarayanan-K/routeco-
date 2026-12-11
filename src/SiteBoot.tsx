import { useEffect, useState } from "react";
import App from "./App";
import { editorialImages } from "./editorialMedia";

/** Coordinate the initial icon with critical media, then begin the hero entrance. */
export default function SiteBoot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let minimumTimer: ReturnType<typeof setTimeout>;
    let deadlineTimer: ReturnType<typeof setTimeout>;
    const hero = new Image();
    hero.src = editorialImages.hero.src;
    const criticalAssets = Promise.allSettled([
      hero.decode(),
      document.fonts.load('400 16px "Michroma"'),
      document.fonts.load('400 16px "Lato"'),
    ]);
    // Slow or unavailable assets must never trap the visitor in the loader.
    const deadline = new Promise<void>(resolve => {
      deadlineTimer = setTimeout(resolve, 2000);
    });
    void Promise.race([criticalAssets, deadline]).then(() => {
      clearTimeout(deadlineTimer);
      if (cancelled) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const minimum = reduce ? 0 : Math.max(0, 480 - performance.now());
      minimumTimer = setTimeout(() => { if (!cancelled) setReady(true); }, minimum);
    });
    return () => {
      cancelled = true;
      clearTimeout(deadlineTimer);
      clearTimeout(minimumTimer);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const loader = document.getElementById("initial-loader");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => {
      document.documentElement.classList.remove("is-initial-loading");
      loader?.classList.add("is-leaving");
      loader?.setAttribute("aria-hidden", "true");
      // Preserve direct links to sections when React mounts after the loading icon.
      if (window.location.hash) {
        try {
          document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
            ?.scrollIntoView({ block: "start", behavior: "instant" });
        } catch { /* Invalid fragments do not prevent the page from opening. */ }
      }
    });
    const removal = setTimeout(() => loader?.remove(), reduce ? 0 : 380);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(removal);
    };
  }, [ready]);

  return ready ? <App /> : null;
}
