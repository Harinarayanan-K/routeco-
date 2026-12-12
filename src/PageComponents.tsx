import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CharacterReveal } from "./TextReveal";
import { editorialImages } from "./editorialMedia";
import type { EditorialImage } from "./editorialMedia";
import { email, phone } from "./siteContent";
import { useTouchImageColor } from "./useTouchImageColor";
import { PrivacySettingsButton } from "./PrivacyBanner";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.85, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="brand" to="/" aria-label="Routeco home">
      <img
        className="brand-mark"
        src="/images/routeco-mark.png"
        alt=""
        width="48"
        height="48"
      />
      {!compact && (
        <img
          className="brand-word"
          src="/images/routeco-wordmark.png"
          alt="Routeco Shipping L.L.C"
          width="180"
          height="44"
        />
      )}
    </Link>
  );
}

export function ButtonLink({
  to,
  children,
  light = false,
  className = "",
}: {
  to: string;
  children: string;
  light?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`button ${light ? "button-light" : "button-outline"} rolling-button ${className}`}
    >
      <span className="button-label">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      <ArrowUpRight size={15} strokeWidth={1.4} aria-hidden="true" />
    </Link>
  );
}

export function PageHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="page-heading wrap">
      <Reveal>
        <p className="eyebrow">{label}</p>
      </Reveal>
      <h1 tabIndex={-1}>
        <CharacterReveal text={title} onMount stagger={0.035} delay={0.08} />
      </h1>
      {description && (
        <Reveal delay={0.18}>
          <p className="page-description">{description}</p>
        </Reveal>
      )}
    </header>
  );
}

export function ImageReveal({
  image,
  className = "",
  eager = false,
  focusable = false,
}: {
  image: EditorialImage;
  className?: string;
  eager?: boolean;
  focusable?: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const touchColor = useTouchImageColor(target, image.src);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  return (
    <motion.div
      ref={target}
      className={`image-reveal ${className}`}
      data-color-revealed={touchColor.revealed}
      {...touchColor.handlers}
      initial={reduced ? false : { clipPath: "inset(8% 0 8% 0)", opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0 0% 0)", opacity: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1.15, ease }}
    >
      <motion.div className="image-parallax" style={{ y: reduced ? 0 : y }}>
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={eager ? "eager" : "lazy"}
          tabIndex={focusable ? 0 : undefined}
        />
      </motion.div>
      <span className="image-touch-hint" aria-hidden="true">{touchColor.hint}</span>
    </motion.div>
  );
}

function CountUp({ value, label }: { value: number; label: string }) {
  const target = useRef<HTMLDivElement>(null);
  const inView = useInView(target, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease,
      onUpdate: (current) => setCount(Math.round(current)),
    });
    return () => controls.stop();
  }, [inView, reduced, value]);
  return (
    <div ref={target} className="reference-stat">
      <span className="stat-number" aria-hidden="true">
        {String(reduced ? value : count).padStart(2, "0")}
      </span>
      <span className="sr-only">{value} </span>
      <span className="eyebrow">{label}</span>
    </div>
  );
}

export function StatsBand() {
  return (
    <section className="stats-band wrap" aria-label="Freight at a glance">
      <CountUp value={6} label="Freight & support services" />
      <CountUp value={4} label="Trade regions" />
      <CountUp value={3} label="Ways to move your cargo" />
      <CountUp value={1} label="Point of contact" />
    </section>
  );
}

export function ContactBanner() {
  return (
    <section id="contact" className="contact reference-contact-banner">
      <img
        src={editorialImages.horizon.src}
        alt=""
        loading="lazy"
        width={editorialImages.horizon.width}
        height={editorialImages.horizon.height}
      />
      <div className="contact-shade" />
      <div className="wrap contact-inner">
        <Reveal>
          <p className="eyebrow">
            Your next chapter starts with a conversation.
          </p>
          <h2>
            <CharacterReveal text="Big ambitions." />
            <br />
            <CharacterReveal text="Let’s move them." delay={0.18} />
          </h2>
          <div className="contact-buttons">
            <ButtonLink to="/booking" light>
              Start your next shipment
            </ButtonLink>
            <ButtonLink to="/contact">Talk to our team</ButtonLink>
          </div>
        </Reveal>
        <span className="contact-signoff">REACH. RESOLVE. REVOLUTIONIZE.</span>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer wrap">
      <Reveal className="footer-main">
        <div className="footer-brand">
          <Brand />
          <p>
            Freight forwarding from Dubai.
            <br />
            Handled with care. Connected to the world.
          </p>
        </div>
        <div className="footer-links">
          <span className="eyebrow">Explore</span>
          <Link to="/services">Our services</Link>
          <Link to="/about">Our approach</Link>
          <Link to="/network">Global network</Link>
          <Link to="/gallery">Freight in focus</Link>
        </div>
        <div className="footer-links">
          <span className="eyebrow">Let’s talk</span>
          <Link to="/booking">Get a quote</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/tracking">Shipment updates</Link>
          <a href={`mailto:${email}`}>{email}</a>
          <a href="tel:+97143412551">{phone}</a>
        </div>
        <div className="footer-address">
          <span className="eyebrow">Find us</span>
          <address>
            Office 334, The European Business Centre
            <br />
            Dubai Investment Park 1<br />
            Dubai, United Arab Emirates
            <br />
            P.O. Box 449231
          </address>
          <p>
            Mon–Sat, 9am–6pm
            <br />
            Dubai time (GST)
          </p>
        </div>
      </Reveal>
      <div className="footer-word">
        <CharacterReveal text="ROUTECO" stagger={0.065} />
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Routeco Shipping L.L.C.</span>
        <PrivacySettingsButton />
        <a href="#main">
          Back to top <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
