import { useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { editorialImages } from "./editorialMedia";
import "./shipmentJourney.css";

const stages = [
  {
    name: "Collection",
    title: "A considered beginning.",
    text: "We confirm your cargo, collection point, and requirements, then coordinate a pickup that fits the plan.",
    image: editorialImages.warehouse,
  },
  {
    name: "Transport",
    title: "The right route, considered.",
    text: "Air, sea, or road. We arrange the carrier and keep the journey connected through one team.",
    image: editorialImages.sea,
  },
  {
    name: "Customs",
    title: "Care in the details.",
    text: "We coordinate documentation and clearance with local partners, keeping you informed at each handover.",
    image: editorialImages.customs,
  },
  {
    name: "Delivery",
    title: "The final mile matters.",
    text: "We arrange onward delivery and the final handover, bringing your cargo closer to where it needs to be.",
    image: editorialImages.road,
  },
] as const;
const ease = [0.22, 1, 0.36, 1] as const;
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const motionPreference = () => window.matchMedia(motionQuery).matches;

export default function ShipmentJourney({ paused }: { paused: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useSyncExternalStore(subscribeMotionPreference, motionPreference, () => false);
  const still = paused || !!reduced;
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start center", "end center"],
  });
  const lineProgress = useTransform(scrollYProgress, [0.125, 0.875], [0, 1]);
  useMotionValueEvent(scrollYProgress, "change", value => {
    setActive(Math.min(stages.length - 1, Math.max(0, Math.floor(value * stages.length))));
  });
  function select(index: number) {
    const step = document.getElementById(`journey-${index}`);
    if (!step) return;
    setActive(index);
    window.scrollTo({
      top: window.scrollY + step.getBoundingClientRect().top + step.offsetHeight / 2 - window.innerHeight / 2,
      behavior: still ? "instant" : "smooth",
    });
  }
  return (
    <section className="shipment-journey section" id="journey" aria-labelledby="journey-title">
      <div className="wrap">
        <div className="journey-heading">
          <div>
            <p className="eyebrow"><span className="crosshair" />From first mile to final handover</p>
            <h2 id="journey-title">Every mile.<br />Personally handled.</h2>
          </div>
          <p>Across every stage, one team<br className="journey-intro-break" /> keeps the journey connected.</p>
        </div>
        <div className="journey-layout" data-stage={stages[active].name}>
          <div className="journey-visual">
            <figure className="journey-media">
              {stages.map((stage, index) => (
                <motion.img
                  key={stage.name}
                  src={stage.image.src}
                  alt={stage.image.alt}
                  width={stage.image.width}
                  height={stage.image.height}
                  loading="lazy"
                  aria-hidden={active !== index}
                  initial={false}
                  animate={{ opacity: active === index ? 1 : 0, scale: active === index || still ? 1 : 1.025 }}
                  transition={{ duration: still ? 0 : 0.8, ease }}
                />
              ))}
              <div className="journey-media-shade" />
              <figcaption className="journey-captions">
                {stages.map((stage, index) => (
                <motion.div
                  key={stage.name}
                  aria-hidden={active !== index}
                  initial={false}
                  animate={{ opacity: active === index ? 1 : 0, y: active === index || still ? 0 : 8 }}
                  transition={{ duration: still ? 0 : 0.55, ease }}
                >
                  <span>{stage.name}</span>
                  <p>{stage.title}</p>
                </motion.div>
              ))}
              </figcaption>
            </figure>
            <nav className="journey-navigation" aria-label="Shipment journey stages">
              {stages.map((stage, index) => (
                <button key={stage.name} onClick={() => select(index)}
                  aria-current={active === index ? "step" : undefined}
                  aria-controls={`journey-${index}`}>
                  {stage.name}
                </button>
              ))}
            </nav>
          </div>
          <div className="journey-track" ref={track}>
            <div className="journey-rail" aria-hidden="true"><motion.span style={{ scaleY: lineProgress }} /></div>
            {stages.map((stage, index) => (
              <article className="journey-step" id={`journey-${index}`} key={stage.name}
                data-active={index === active} aria-labelledby={`journey-step-title-${index}`}>
                <img className="journey-step-photo" src={stage.image.src} alt={stage.image.alt}
                  width={stage.image.width} height={stage.image.height} loading="lazy" />
                <span className="journey-step-dot" aria-hidden="true" />
                <p className="journey-stage-name">{stage.name}</p>
                <h3 id={`journey-step-title-${index}`}>{stage.title}</h3>
                <p className="journey-step-copy">{stage.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
