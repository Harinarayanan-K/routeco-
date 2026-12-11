import { useCallback, useEffect, useState } from "react";
import App from "./App";

/** Coordinate the initial icon with critical media, then begin the hero entrance. */
export default function SiteBoot() {
  const [mounted, setMounted] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const onHeroReady = useCallback(() => setMediaReady(true), []);
  useEffect(() => {
    let cancelled = false;
    let minimumTimer: ReturnType<typeof setTimeout>;
    let deadlineTimer: ReturnType<typeof setTimeout>;
    const criticalAssets = Promise.allSettled([
      document.fonts.load('400 16px "Michroma"'),
      document.fonts.load('400 16px "Lato"'),
    ]);
    // Slow or unavailable assets must never trap the visitor in the loader.
    deadlineTimer = setTimeout(() => {
      setMounted(true);
      setMediaReady(true);
    }, 2000);
    void criticalAssets.then(() => {
      if (cancelled) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const minimum = reduce ? 0 : Math.max(0, 480 - performance.now());
      minimumTimer = setTimeout(() => { if (!cancelled) setMounted(true); }, minimum);
    });
    return () => {
      cancelled = true;
      clearTimeout(deadlineTimer);
      clearTimeout(minimumTimer);
    };
  }, []);

  useEffect(() => {
    if (!mounted || !mediaReady) return;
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
  }, [mounted, mediaReady]);

  return mounted ? <App onHeroReady={onHeroReady} /> : null;
}
