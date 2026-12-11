import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { editorialImages, heroFilm } from "./editorialMedia";
import "./heroFilm.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
type DataConnection = EventTarget & { saveData?: boolean };
const connection = () => (navigator as Navigator & { connection?: DataConnection }).connection;
const preferStill = () => window.matchMedia(motionQuery).matches || !!connection()?.saveData;
function subscribePreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  const network = connection();
  query.addEventListener("change", onChange);
  network?.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
    network?.removeEventListener("change", onChange);
  };
}

/** The poster remains underneath the film, including when autoplay is unavailable. */
export default function HeroFilm({ paused }: { paused: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playRequested = useRef(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const still = useSyncExternalStore(subscribePreference, preferStill, () => true);
  const enabled = !!heroFilm.src && !still && !failed;
  const playing = enabled && visible && !hidden && !paused;

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    let active = true;
    playRequested.current = playing;
    if (playing) {
      node.muted = true;
      void node.play().then(() => {
        // A pending play promise must not restart a paused or offscreen film.
        if (!playRequested.current) node.pause();
      }).catch(() => {
        if (active) setReady(false);
      });
    } else node.pause();
    return () => { active = false; playRequested.current = false; node.pause(); };
  }, [playing]);

  return (
    <div className="hero-film" ref={container} data-motion={playing ? "running" : "paused"}>
      <img className="hero-poster" src={editorialImages.hero.src}
        alt={editorialImages.hero.alt} fetchPriority="high"
        width={editorialImages.hero.width} height={editorialImages.hero.height} />
      {enabled && <video ref={video} className="hero-video" data-ready={ready}
        src={heroFilm.src!} poster={editorialImages.hero.src}
        muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
        onPlaying={() => setReady(true)}
        onError={() => { setReady(false); setFailed(true); }} />}
    </div>
  );
}
