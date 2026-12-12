import { useEffect, useRef, useState } from "react";
import { heroFilm } from "./editorialMedia";
import "./heroFilm.css";

/** Keep the same video mounted in every theme, including when autoplay is blocked. */
export default function HeroFilm({ onReady }: { onReady: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playRequested = useRef(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [ready, setReady] = useState(false);
  const playing = visible && !hidden;

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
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
    const resume = () => {
      if (!playRequested.current || !node.paused) return;
      node.muted = true;
      void node
        .play()
        .then(() => {
          // A pending play promise must not restart an offscreen or hidden film.
          if (!playRequested.current) node.pause();
        })
        .catch((error: unknown) => {
          if (
            active &&
            !(error instanceof DOMException && error.name === "AbortError")
          ) {
            // Keep the decoded video frame and retry on the next user gesture.
            onReady();
          }
        });
    };
    if (playing) resume();
    else node.pause();
    document.addEventListener("pointerdown", resume, true);
    document.addEventListener("keydown", resume, true);
    return () => {
      active = false;
      playRequested.current = false;
      node.pause();
      document.removeEventListener("pointerdown", resume, true);
      document.removeEventListener("keydown", resume, true);
    };
  }, [playing, onReady]);

  return (
    <div
      className="hero-film"
      ref={container}
      data-motion={playing ? "running" : "paused"}
    >
      <video
        ref={video}
        className="hero-video"
        data-ready={ready}
        src={heroFilm.src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onLoadedData={() => {
          setReady(true);
          onReady();
        }}
        onPlaying={() => {
          setReady(true);
          if (!playRequested.current) video.current?.pause();
        }}
        onError={onReady}
      />
    </div>
  );
}
