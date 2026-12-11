import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Lenis from "lenis";
import SilkBackground from "./SilkBackground";
import NetworkGlobe from "./NetworkGlobe";
import ShipmentJourney from "./ShipmentJourney";
import TrackingAnimation from "./TrackingAnimation";
import EditorialGallery from "./EditorialGallery";
import HeroFilm from "./HeroFilm";
import { editorialImages } from "./editorialMedia";
import type { EditorialImage } from "./editorialMedia";
import { CharacterReveal, WordReveal } from "./TextReveal";
import {
  Check,
  ChevronDown,
  Copy,
  Globe2,
  Images,
  Mail,
  Menu,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  X,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const email = "info@routeco.ae";
const phone = "+971 4 341 2551";

type Service = {
  title: string;
  tag: string;
  text: string;
  image: EditorialImage;
  detail: string;
  features: string[];
};
const services: Service[] = [
  {
    title: "Air freight",
    tag: "When every hour matters",
    text: "For the cargo that can’t wait. The right flight, the right paperwork, and a team that keeps pace.",
    image: editorialImages.air,
    detail:
      "Time-sensitive cargo deserves more than a booking. We coordinate airline space out of Dubai, prepare your airway bill, and handle airport formalities so every handover is considered.",
    features: [
      "Urgent and high-value shipments",
      "Airline booking and coordination",
      "Import and export documentation",
      "Airport customs formalities",
    ],
  },
  {
    title: "Sea freight",
    tag: "Big possibilities. Considered routes.",
    text: "Across oceans, without the uncertainty. Full and shared containers, planned around your business.",
    image: editorialImages.sea,
    detail:
      "From a few pallets to a full container, we plan your shipment around the sailing, the cargo, and your timeline. Our team coordinates space to and from the main ports, including Jebel Ali.",
    features: [
      "Full container loads (FCL)",
      "Less than container loads (LCL)",
      "Import and export coordination",
      "Sailing and port documentation",
    ],
  },
  {
    title: "Road freight",
    tag: "The connection that goes further",
    text: "From your door to theirs. Dependable road connections across the UAE and the wider Gulf.",
    image: editorialImages.road,
    detail:
      "The last mile deserves the same care as the first. We arrange trucks, trailers, and vans across the UAE and Gulf, coordinating collection, cross-border documents, and delivery to site.",
    features: [
      "UAE and GCC transport",
      "Door-to-door collection and delivery",
      "Cross-border documentation",
      "Truck, trailer, and van coordination",
    ],
  },
];

const supportServices: Service[] = [
  {
    title: "Customs clearance",
    tag: "Paperwork, handled.",
    text: "Fewer loose ends at the border.",
    image: editorialImages.customs,
    detail:
      "We check your import and export documents before filing, helping prevent avoidable delays at UAE customs. Our team handles the details that keep your shipment moving.",
    features: [
      "UAE import and export clearance",
      "Document checking before filing",
      "Coordination with your freight booking",
    ],
  },
  {
    title: "Warehousing",
    tag: "Room for your next move.",
    text: "Space, flexibility, and a little breathing room.",
    image: editorialImages.warehouse,
    detail:
      "Short- and long-term storage near the port and airport, with the practical support your goods need between journeys.",
    features: [
      "Short- and long-term storage",
      "Picking and packing",
      "Labelling and cargo preparation",
    ],
  },
  {
    title: "Project cargo",
    tag: "A plan for the exceptional.",
    text: "For the loads that need a different approach.",
    image: editorialImages.project,
    detail:
      "Heavy, oversized, or simply awkward: some cargo needs its own plan. We coordinate the lift, route, and permits, then supervise the move.",
    features: [
      "Heavy and oversized cargo",
      "Route and lift planning",
      "Permit coordination and move supervision",
    ],
  },
];

const regions = [
  {
    name: "Asia",
    caption: "Across the world’s trading engines.",
    text: "Sea and air connections from China, Vietnam, Korea, and Singapore. Regular links with India, Pakistan, Bangladesh, and Sri Lanka.",
    gateways: "Far East · Indian subcontinent",
  },
  {
    name: "Europe",
    caption: "From European gateways to your door.",
    text: "Sea and air freight through major European gateways, with onward road connections coordinated by our agent partners.",
    gateways: "European ports · Air hubs · Inland connections",
  },
  {
    name: "GCC",
    caption: "Closer connections. Across the Gulf.",
    text: "Road transport across the UAE and into Oman, Saudi Arabia, and the wider Gulf. Local knowledge at every border.",
    gateways: "UAE · Oman · Saudi Arabia · Wider Gulf",
  },
  {
    name: "Africa & Americas",
    caption: "Your next market, within reach.",
    text: "East and West Africa through Gulf hubs, with North and South America reached through carrier services and our agent network.",
    gateways: "Africa · North America · South America",
  },
];

function Reveal({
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

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a className="brand" href="#home" aria-label="Routeco home">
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
    </a>
  );
}

function Header({ onQuote }: { onQuote: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = [
    ["Services", "#services"],
    ["Our approach", "#approach"],
    ["Global network", "#network"],
    ["Track shipment", "#track"],
  ];
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header className={`header ${scrolled || open ? "header-solid" : ""}`}>
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map(([title, link]) => (
          <a href={link} key={link}>
            {title}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <button className="button button-small button-light" onClick={onQuote}>
          Get a quote
        </button>
        <button
          className="menu-button icon-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            {nav.map(([title, link]) => (
              <a key={link} href={link} onClick={() => setOpen(false)}>
                {title}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)}>
              Contact
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({
  onQuote,
  onGallery,
  paused,
  onToggleMotion,
  onReady,
}: {
  onQuote: () => void;
  onGallery: () => void;
  paused: boolean;
  onToggleMotion: () => void;
  onReady: () => void;
}) {
  const target = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end start"],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  return (
    <section className="hero hero-reference" id="home" ref={target}>
      <motion.div
        className="hero-media"
        style={{ y: reduced ? 0 : mediaY, scale: reduced ? 1 : mediaScale }}
      >
        <HeroFilm paused={paused} onReady={onReady} />
      </motion.div>
      <div className="hero-shade" />
      <motion.div
        className="hero-content wrap"
        style={{ y: reduced ? 0 : contentY }}
      >
        <motion.div
          className="hero-overline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <span>Freight forwarding — Dubai</span>
          <span className="hero-coordinate">Dubai roots. Global reach.</span>
        </motion.div>
        <h1 className="hero-word">
          <CharacterReveal text="ROUTECO" onMount delay={0.1} />
        </h1>
        <div className="hero-bottom">
          <motion.div
            className="hero-message"
            initial={{ opacity: 0.001, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease }}
          >
            <p className="hero-tagline">Your ambition. In motion.</p>
            <p className="hero-description">
              Across borders. Beyond expectations.
              <br />
              Air, sea, and road freight with one team
              <br className="desktop-only" /> beside you, all the way.
            </p>
          </motion.div>
          <motion.div
            className="hero-aside"
            initial={{ opacity: 0.001, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.8, ease }}
          >
            <div className="hero-buttons">
              <button className="button button-light" onClick={onQuote}>
                Let’s move your cargo
              </button>
              <a className="button button-outline" href="#services">
                Explore services
              </a>
            </div>
          </motion.div>
        </div>
        <div className="hero-foot">
          <a className="scroll-link" href="#approach">
            <span className="scroll-line" />
            <span>Scroll to discover</span>
          </a>
          <button className="gallery-button" onClick={onGallery}>
            <span className="gallery-ring">
              <Images size={14} />
            </span>
            <span>Explore our world</span>
          </button>
          <button
            className="playback-control"
            onClick={onToggleMotion}
            disabled={!!reduced}
            aria-label={
              reduced
                ? "Reduced motion enabled"
                : paused
                  ? "Play ambient animation"
                  : "Pause ambient animation"
            }
          >
            {paused || reduced ? <Play size={13} /> : <Pause size={13} />}
            <span>
              {reduced
                ? "Reduced motion"
                : paused
                  ? "Play motion"
                  : "Pause motion"}
            </span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}

function Approach() {
  return (
    <section id="approach" className="approach section wrap">
      <Reveal className="section-label">
        <span className="crosshair" />
        The Routeco approach
      </Reveal>
      <div>
        <h2 className="statement">
          <WordReveal text="The world keeps moving. So should your business. We bring clarity to the complex, care to every handover, and your cargo closer to where it needs to be." />
        </h2>
        <Reveal className="approach-bottom" delay={0.35}>
          <p>
            We’re a Dubai-based freight forwarding team with a simple belief:
            moving cargo should move your business forward. One point of
            contact. Considered routes. No loose ends.
          </p>
          <a className="text-link" href="#contact">
            Meet your next logistics partner
            <span className="link-line" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service;
  index: number;
  onSelect: () => void;
}) {
  return (
    <Reveal delay={index * 0.1} className="service-card">
      <button
        className="service-card-button"
        onClick={onSelect}
        aria-label={`Explore ${service.title}`}
      >
        <div className="service-image">
          <img
            src={service.image.src}
            alt={service.image.alt}
            loading="lazy"
            width={service.image.width}
            height={service.image.height}
          />
          <div className="service-image-shade" />
          <span className="service-tag">{service.tag}</span>
          <span className="service-open">
            <Plus size={22} strokeWidth={1} />
          </span>
        </div>
        <div className="service-info">
          <h3>{service.title}</h3>
          <span>Explore service</span>
        </div>
        <p>{service.text}</p>
      </button>
    </Reveal>
  );
}

function Services({ onSelect }: { onSelect: (service: Service) => void }) {
  return (
    <section className="services section wrap" id="services">
      <Reveal className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="crosshair" />
            Built around your cargo
          </p>
          <h2>
            <CharacterReveal text="Every route." />
            <br />
            <span className="muted">
              <CharacterReveal text="The same care." delay={0.18} />
            </span>
          </h2>
        </div>
        <p className="section-heading-description">
          Different cargo. Different priorities.
          <br />
          The right way forward, every time.
        </p>
      </Reveal>
      <div className="service-grid">
        {services.map((service, i) => (
          <ServiceCard
            key={service.title}
            service={service}
            index={i}
            onSelect={() => onSelect(service)}
          />
        ))}
      </div>
      <Reveal className="support-services">
        <p>
          And everything
          <br />
          between the miles.
        </p>
        <div>
          {supportServices.map((service) => (
            <button key={service.title} onClick={() => onSelect(service)}>
              <span>{service.title}</span>
              <Plus size={18} strokeWidth={1.2} />
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function Network({ onQuote, paused }: { onQuote: () => void; paused: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <section id="network" className="network section">
      <div className="wrap">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">
              <span className="crosshair" />
              The world, within reach
            </p>
            <h2>
              <CharacterReveal text="Rooted in Dubai." />
              <br />
              <span className="muted">
                <CharacterReveal text="Connected to you." delay={0.18} />
              </span>
            </h2>
          </div>
          <span className="network-label">
            <Globe2 size={17} strokeWidth={1.2} />
            Across borders. In good hands.
          </span>
        </Reveal>
        <div className="network-grid">
          <Reveal className="globe-container">
            <NetworkGlobe paused={paused} region={active} regionName={regions[active].name} />
          </Reveal>
          <div className="network-detail">
            <Reveal>
              <p className="network-intro">
                A global journey.
                <br />A personal point of contact.
              </p>
              <p className="body-muted">
                Our agent partners handle collection, customs, and delivery at
                the far end. You stay connected to one team, from the first
                conversation to the final handover.
              </p>
            </Reveal>
            <div
              className="region-tabs"
              role="tablist"
              aria-label="Explore trade regions"
            >
              {regions.map((region, i) => (
                <button
                  key={region.name}
                  role="tab"
                  id={`region-tab-${i}`}
                  aria-controls="region-panel"
                  aria-selected={active === i}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      const next =
                        (active +
                          (e.key === "ArrowRight" ? 1 : -1) +
                          regions.length) %
                        regions.length;
                      setActive(next);
                      document.getElementById(`region-tab-${next}`)?.focus();
                    }
                  }}
                >
                  {region.name}
                </button>
              ))}
            </div>
            <div
              id="region-panel"
              role="tabpanel"
              aria-labelledby={`region-tab-${active}`}
              tabIndex={0}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -7 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3>{regions[active].caption}</h3>
                  <p className="body-muted">{regions[active].text}</p>
                  <p className="gateway-label">{regions[active].gateways}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <button className="text-link" onClick={onQuote}>
              Let’s find your route
              <span className="link-line" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tracking({ paused }: { paused: boolean }) {
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const ref = reference.trim();
    if (ref.length < 6 || !/^[a-zA-Z0-9\- /]+$/.test(ref)) {
      setError(
        "Enter the reference from your booking confirmation (at least 6 letters or numbers).",
      );
      setSubmitted("");
      return;
    }
    setError("");
    setSubmitted(ref.toUpperCase());
  }
  return (
    <section id="track" className="tracking wrap" aria-labelledby="tracking-title">
      <Reveal className="tracking-inner">
        <div className="tracking-intro">
          <p className="eyebrow">
            <span className="crosshair" />
            Every mile, connected
          </p>
          <h2 id="tracking-title">
            <CharacterReveal text="Track your" />
            <br />
            <span className="muted">
              <CharacterReveal text="shipment." delay={0.18} />
            </span>
          </h2>
          <p className="body-muted">
            Enter your booking reference. Our team will help you find the
            latest confirmed update.
          </p>
        </div>
        <div className="tracking-visual">
          <TrackingAnimation paused={paused} />
        </div>
        <div className="tracking-form-wrap">
          <form onSubmit={submit} className="tracking-form" noValidate>
            <label htmlFor="tracking-reference">Your shipment reference</label>
            <div className={`tracking-input ${error ? "input-error" : ""}`}>
              <Search size={20} strokeWidth={1.4} />
              <input
                id="tracking-reference"
                name="reference"
                placeholder="Enter your booking reference"
                maxLength={60}
                autoComplete="off"
                spellCheck={false}
                value={reference}
                onChange={(e) => {
                  setReference(e.target.value);
                  setError("");
                  setSubmitted("");
                }}
                aria-invalid={!!error}
                aria-describedby={error ? "tracking-help tracking-error" : "tracking-help"}
                required
              />
            </div>
            {error && (
              <p className="form-error" id="tracking-error" role="alert">
                {error}
              </p>
            )}
            <button className="button button-light tracking-submit" type="submit">
              Get update
            </button>
            <p id="tracking-help" className="form-help">
              Use the reference on your booking confirmation.
            </p>
          </form>
          <AnimatePresence>
            {submitted && (
              <motion.div
                className="tracking-result"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                role="status"
              >
                <p className="eyebrow">Reference: {submitted}</p>
                <h3>Send your reference to our team.</h3>
                <p>
                  We’ll check your shipment file and reply with the latest
                  confirmed details.
                </p>
                <a
                  className="text-link"
                  href={`mailto:${email}?subject=${encodeURIComponent(`Shipment update — ${submitted}`)}&body=${encodeURIComponent(`Hello Routeco,\n\nPlease share the latest position and delivery update for my shipment.\n\nBooking reference: ${submitted}\n\nThank you.`)}`}
                >
                  Request a shipment update
                  <span className="link-line" />
                </a>
              </motion.div>
            )}
          </AnimatePresence>
          <a className="tracking-call" href="tel:+97143412551">
            <Phone size={18} strokeWidth={1.4} />
            <span>Prefer a person? <strong>{phone}</strong></span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}

function PromiseSection() {
  const promises = [
    {
      title: "One team. Your team.",
      text: "One person owns your file from booking to delivery. Someone who knows your cargo, and knows your name.",
    },
    {
      title: "Clarity comes standard.",
      text: "A clear quote before you commit. Straight answers when you ask. Updates when something changes.",
    },
    {
      title: "The details make the difference.",
      text: "Documents checked. Handover coordinated. Every small thing considered, so the big things keep moving.",
    },
  ];
  return (
    <section className="promise section wrap">
      <Reveal className="promise-heading">
        <p className="eyebrow">
          <span className="crosshair" />
          More than moving cargo
        </p>
        <h2>
          <CharacterReveal text="We carry your trust." />
          <br />
          <span className="muted">
            <CharacterReveal text="That matters to us." delay={0.18} />
          </span>
        </h2>
      </Reveal>
      <div className="promise-grid">
        {promises.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <span className="promise-mark" aria-hidden="true">
              {i === 0 ? (
                <svg viewBox="0 0 60 60">
                  <circle cx="23" cy="30" r="17" />
                  <circle cx="39" cy="30" r="17" />
                </svg>
              ) : i === 1 ? (
                <svg viewBox="0 0 60 60">
                  <path d="M8 16h44M8 30h32M8 44h44" />
                  <circle cx="48" cy="30" r="4" />
                </svg>
              ) : (
                <svg viewBox="0 0 60 60">
                  <path d="M30 5v50M5 30h50M12 12l36 36M48 12 12 48" />
                  <circle cx="30" cy="30" r="13" />
                </svg>
              )}
            </span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FAQ() {
  const questions = [
    {
      q: "What’s the best way to move my cargo?",
      a: "It depends on your timeline, cargo size, route, and budget. Air is suited to urgent or high-value shipments; sea can offer better value for planned container loads; road connects the UAE and Gulf. Share the details and our team will recommend a route.",
    },
    {
      q: "Can you handle customs and paperwork?",
      a: "Yes. Our team handles UAE import and export clearance and checks documents before filing. The exact requirements depend on the goods and destination. Speak with us before shipping so we can confirm what your cargo needs.",
    },
    {
      q: "What do you need to prepare a quote?",
      a: "Tell us the collection and delivery locations, a description of the goods, the weight and dimensions, and your preferred shipping date. If you have an invoice or packing list, mention it in your enquiry.",
    },
    {
      q: "How do I get an update on my shipment?",
      a: "Have your booking reference ready and use the shipment update form above, or contact your Routeco coordinator. You can also call +971 4 341 2551, Monday to Saturday, 9am–6pm Dubai time.",
    },
  ];
  return (
    <section className="faq section wrap">
      <Reveal>
        <p className="eyebrow">
          <span className="crosshair" />
          Before we get moving
        </p>
        <h2>
          <CharacterReveal text="Good questions." />
          <br />
          <span className="muted">
            <CharacterReveal text="Clear answers." delay={0.18} />
          </span>
        </h2>
        <a href={`mailto:${email}`} className="text-link">
          Ask us something else
          <span className="link-line" />
        </a>
      </Reveal>
      <div className="faq-list">
        {questions.map(({ q, a }) => (
          <details key={q}>
            <summary>
              {q}
              <Plus size={18} strokeWidth={1.2} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Contact({ onQuote }: { onQuote: () => void }) {
  return (
    <>
      <section id="contact" className="contact">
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
              <button className="button button-light" onClick={onQuote}>
                Start your next shipment
              </button>
              <a className="button button-outline" href={`mailto:${email}`}>
                Talk to our team
              </a>
            </div>
          </Reveal>
          <span className="contact-signoff">
            REACH. RESOLVE. REVOLUTIONIZE.
          </span>
        </div>
      </section>
      <footer className="footer wrap">
        <div className="footer-main">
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
            <a href="#services">Our services</a>
            <a href="#approach">Our approach</a>
            <a href="#network">Global network</a>
            <a href="#track">Shipment updates</a>
          </div>
          <div className="footer-links">
            <span className="eyebrow">Let’s talk</span>
            <a href={`mailto:${email}`}>{email}</a>
            <a href="tel:+97143412551">{phone}</a>
            <p>
              Mon–Sat, 9am–6pm
              <br />
              Dubai time (GST)
            </p>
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
          </div>
        </div>
        <div className="footer-word" aria-hidden="true">
          ROUTECO
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Routeco Shipping L.L.C.</span>
          <span>Every route starts with trust.</span>
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </>
  );
}

type Modal =
  | { type: "quote" }
  | { type: "gallery" }
  | { type: "service"; service: Service }
  | null;

function Dialog({
  children,
  title,
  onClose,
  wide = false,
}: {
  children: ReactNode;
  title: string;
  onClose: () => void;
  wide?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    el?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={`dialog ${wide ? "dialog-wide" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose();
        }
      }}
      data-lenis-prevent
    >
      <button
        className="dialog-close icon-button"
        aria-label="Close dialog"
        onClick={onClose}
      >
        <X size={21} />
      </button>
      {children}
    </dialog>
  );
}

function QuoteForm() {
  const [prepared, setPrepared] = useState<{
    subject: string;
    body: string;
  } | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setDraft(
      Object.fromEntries(
        Array.from(data.entries(), ([key, value]) => [key, String(value)]),
      ),
    );
    setCopied(false);
    setCopyError(false);
    const get = (key: string) => String(data.get(key) || "").trim();
    setPrepared({
      subject: `Freight enquiry — ${get("origin")} to ${get("destination")}`,
      body: `Hello Routeco,\n\nI would like a quote for the following shipment.\n\nName: ${get("name")}\nEmail: ${get("email")}\nCompany: ${get("company") || "Not specified"}\nService: ${get("service")}\nFrom: ${get("origin")}\nTo: ${get("destination")}\n\nCargo details:\n${get("cargo")}\n\nPlease let me know the recommended route, estimated timing, and pricing.\n\nThank you,\n${get("name")}`,
    });
  }
  async function copy() {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(
        `${prepared.subject}\n\n${prepared.body}`,
      );
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }
  if (prepared)
    return (
      <div className="quote-prepared">
        <span className="prepared-check">
          <Check size={25} />
        </span>
        <p className="eyebrow">The first step, taken.</p>
        <h2>
          Your enquiry
          <br />
          is ready.
        </h2>
        <p className="body-muted">
          Review your details below, then open your email app to send them to{" "}
          {email}. Nothing has been sent yet.
        </p>
        <pre className="enquiry-preview">{prepared.body}</pre>
        <a
          className="button button-light"
          href={`mailto:${email}?subject=${encodeURIComponent(prepared.subject)}&body=${encodeURIComponent(prepared.body)}`}
        >
          <Mail size={16} />
          Open email to send
        </a>
        <button className="button button-outline" onClick={copy}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied" : "Copy enquiry"}
        </button>
        {copyError && (
          <p className="form-error" role="alert">
            Select and copy the enquiry above, then email it to {email}.
          </p>
        )}
        <button
          className="text-link back-to-form"
          onClick={() => setPrepared(null)}
        >
          Edit shipment details
          <span className="link-line" />
        </button>
      </div>
    );
  return (
    <>
      <p className="eyebrow">Let’s make your next move.</p>
      <h2>
        A route starts
        <br />
        with a hello.
      </h2>
      <p className="body-muted quote-description">
        Tell us what you’re moving. We’ll take it from here.
      </p>
      <form className="quote-form" onSubmit={prepare}>
        <div className="form-row">
          <label>
            Your name
            <input
              name="name"
              defaultValue={draft.name}
              autoComplete="name"
              placeholder="Full name"
              required
              maxLength={100}
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              defaultValue={draft.email}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              maxLength={150}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Company <span className="optional">(optional)</span>
            <input
              name="company"
              defaultValue={draft.company}
              autoComplete="organization"
              placeholder="Company name"
              maxLength={120}
            />
          </label>
          <label>
            Service
            <div className="select-wrap">
              <select
                name="service"
                defaultValue={draft.service || "Not sure — please advise"}
              >
                <option>Not sure — please advise</option>
                <option>Air freight</option>
                <option>Sea freight</option>
                <option>Road freight</option>
                <option>Customs clearance</option>
                <option>Warehousing</option>
                <option>Project cargo</option>
              </select>
              <ChevronDown size={16} />
            </div>
          </label>
        </div>
        <div className="form-row">
          <label>
            Moving from
            <input
              name="origin"
              defaultValue={draft.origin}
              placeholder="City, country"
              required
              maxLength={120}
            />
          </label>
          <label>
            Moving to
            <input
              name="destination"
              defaultValue={draft.destination}
              placeholder="City, country"
              required
              maxLength={120}
            />
          </label>
        </div>
        <label>
          Cargo details
          <textarea
            name="cargo"
            defaultValue={draft.cargo}
            placeholder="What are you shipping? Include weight, dimensions, and preferred dates if you know them."
            required
            rows={3}
            maxLength={1800}
          />
        </label>
        <p className="form-help">
          We’ll prepare an email for you to review and send to our team.
        </p>
        <button className="button button-light" type="submit">
          Prepare my enquiry
        </button>
      </form>
    </>
  );
}

function App({ onHeroReady }: { onHeroReady: () => void }) {
  const [modal, setModal] = useState<Modal>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: { offset: -95 },
      autoRaf: true,
    });
    return () => lenis.destroy();
  }, [reduced]);
  const openQuote = () => setModal({ type: "quote" });
  return (
    <div className={`site-shell${motionPaused ? " motion-paused" : ""}`}>
      <SilkBackground paused={motionPaused} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <motion.div
        className="scroll-progress"
        style={{ scaleX: scrollYProgress }}
      />
      <Header onQuote={openQuote} />
      <main id="main">
        <Hero
          onQuote={openQuote}
          onGallery={() => setModal({ type: "gallery" })}
          paused={motionPaused}
          onToggleMotion={() => setMotionPaused((value) => !value)}
          onReady={onHeroReady}
        />
        <div
          className="brand-strip"
          aria-label="Reach. Resolve. Revolutionize."
        >
          <div className="brand-strip-track" aria-hidden="true">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                REACH <span className="strip-symbol">✳</span> RESOLVE{" "}
                <span className="strip-symbol">✳</span> REVOLUTIONIZE{" "}
                <span className="strip-symbol">✳</span>
              </span>
            ))}
          </div>
        </div>
        <Approach />
        <Services
          onSelect={(service) => setModal({ type: "service", service })}
        />
        <ShipmentJourney paused={motionPaused} />
        <Network onQuote={openQuote} paused={motionPaused} />
        <Tracking paused={motionPaused} />
        <PromiseSection />
        <FAQ />
        <Contact onQuote={openQuote} />
      </main>
      {modal && (
        <Dialog
          title={
            modal.type === "quote"
              ? "Request a freight quote"
              : modal.type === "gallery"
                ? "Routeco image gallery"
                : modal.service.title
          }
          onClose={() => setModal(null)}
          wide={modal.type === "gallery"}
        >
          {modal.type === "quote" ? (
            <QuoteForm />
          ) : modal.type === "gallery" ? (
            <EditorialGallery />
          ) : (
            <div className="service-modal">
              <img
                src={modal.service.image.src}
                alt={modal.service.image.alt}
                width={modal.service.image.width}
                height={modal.service.image.height}
                tabIndex={0}
              />
              <p className="eyebrow">{modal.service.tag}</p>
              <h2>{modal.service.title}</h2>
              <p className="body-muted">{modal.service.detail}</p>
              <ul>
                {modal.service.features.map((f) => (
                  <li key={f}>
                    <Check size={16} />
                    {f}
                  </li>
                ))}
              </ul>
              <button className="button button-light" onClick={openQuote}>
                Discuss your shipment
              </button>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
}

export default App;
