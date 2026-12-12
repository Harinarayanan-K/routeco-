import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { editorialCollection } from "./editorialMedia";
import { useTouchImageColor } from "./useTouchImageColor";

export default function EditorialGallery({
  initialIndex = 0,
}: {
  initialIndex?: number;
}) {
  const [index, setIndex] = useState(initialIndex);
  const image = editorialCollection[index];
  const stage = useRef<HTMLDivElement>(null);
  const touchColor = useTouchImageColor(stage, image.src);
  const move = (direction: number) =>
    setIndex(
      (value) =>
        (value + direction + editorialCollection.length) %
        editorialCollection.length,
    );

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setIndex(
          (value) =>
            (value +
              (event.key === "ArrowRight" ? 1 : -1) +
              editorialCollection.length) %
            editorialCollection.length,
        );
      }
    }
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, []);

  useEffect(() => {
    const preload = new Image();
    preload.src =
      editorialCollection[(index + 1) % editorialCollection.length].src;
  }, [index]);

  return (
    <div className="editorial-gallery">
      <div className="editorial-gallery-stage" ref={stage}
        data-color-revealed={touchColor.revealed} {...touchColor.handlers}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={image.src}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            tabIndex={0}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </AnimatePresence>
        <span className="image-touch-hint" aria-hidden="true">{touchColor.hint}</span>
      </div>
      <div className="editorial-gallery-caption">
        <div aria-live="polite" aria-atomic="true">
          <p className="eyebrow">A considered view of global freight</p>
          <h2>{image.title}</h2>
        </div>
        <div className="editorial-gallery-actions">
          <button
            className="button button-outline"
            onClick={() => move(-1)}
            aria-label="Previous image"
          >
            Previous
          </button>
          <span className="editorial-gallery-count">
            {index + 1} / {editorialCollection.length}
          </span>
          <button
            className="button button-outline"
            onClick={() => move(1)}
            aria-label="Next image"
          >
            Next
          </button>
        </div>
      </div>
      <div
        className="editorial-gallery-thumbnails"
        aria-label="Choose a photograph"
      >
        {editorialCollection.map((item, i) => (
          <button
            key={item.src}
            aria-label={`View ${item.title}`}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            <img src={item.thumb} alt="" width={160} height={100} />
          </button>
        ))}
      </div>
    </div>
  );
}
