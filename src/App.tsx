import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import {
  Brand,
  Reveal,
  ButtonLink,
  PageHeading,
  SiteFooter,
  ContactBanner,
  StatsBand,
} from "./PageComponents";
import {
  ServicesPage,
  ServiceDetailPage,
  ContactPage,
  BookingPage,
  AboutPage,
  GalleryPage,
  SelectedFreight,
  NotFoundPage,
} from "./Pages";
import { allServices, email, phone } from "./siteContent";
import { ThemeToggle } from "./ThemeProvider";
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
import ClientTestimonials from "./TestimonialsSection";
import TrackingAnimation from "./TrackingAnimation";
import EditorialGallery from "./EditorialGallery";
import HeroFilm from "./HeroFilm";
import PrivacyBanner from "./PrivacyBanner";
import { CharacterReveal, WordReveal } from "./TextReveal";
import {
  Globe2,
  Images,
  Phone,
  Plus,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const ChatWidget = lazy(() => import("./ChatWidget"));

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

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLElement>(null);
  const location = useLocation();
  const nav = [
    ["Services", "/services"],
    ["Our approach", "/about"],
    ["Global network", "/network"],
    ["Track shipment", "/tracking"],
    ["Contact", "/contact"],
  ];
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuPanel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Tab") {
        const links = Array.from(
          menuPanel.current?.querySelectorAll<HTMLAnchorElement>("a") || [],
        );
        const first = menuButton.current;
        const last = links.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const resize = () => {
      if (window.innerWidth > 1000) setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  return (
    <header className={`header ${scrolled || open ? "header-solid" : ""}`}>
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map(([title, to]) => (
          <NavLink to={to} key={to}>
            {title}
          </NavLink>
        ))}
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <ButtonLink to="/booking" className="button-small">
          Get a quote
        </ButtonLink>
        <button
          ref={menuButton}
          className={`menu-button icon-button ${open ? "is-open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            ref={menuPanel}
            id="mobile-menu"
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease }}
          >
            <span className="eyebrow">A world of possibilities</span>
            {nav.map(([title, to], i) => (
              <motion.div
                key={to}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.055 + 0.1, duration: 0.4, ease }}
              >
                <NavLink to={to} onClick={() => setOpen(false)}>
                  <span className="eyebrow" aria-hidden="true">
                    0{i + 1}
                  </span>
                  {title}
                  <ArrowUpRight size={22} aria-hidden="true" />
                </NavLink>
              </motion.div>
            ))}
            <Link
              className="mobile-menu-email"
              to="/booking"
              onClick={() => setOpen(false)}
            >
              Start your next shipment <ArrowUpRight size={17} />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ onReady }: { onReady: () => void }) {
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
        <HeroFilm onReady={onReady} />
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
              <ButtonLink to="/booking" light>
                Let’s move your cargo
              </ButtonLink>
              <ButtonLink to="/services">Explore services</ButtonLink>
            </div>
          </motion.div>
        </div>
        <div className="hero-foot">
          <a className="scroll-link" href="#approach">
            <span className="scroll-line" />
            <span>Scroll to discover</span>
          </a>
          <Link className="gallery-button" to="/gallery">
            <span className="gallery-ring">
              <Images size={14} />
            </span>
            <span>Explore our world</span>
          </Link>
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
          <Link className="text-link" to="/about">
            Meet your next logistics partner
            <span className="link-line" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="services reference-services section wrap" id="services">
      <Reveal className="section-heading">
        <div>
          <p className="eyebrow">Services — 02</p>
          <h2>
            <CharacterReveal text="What we do." />
          </h2>
        </div>
        <ButtonLink to="/services">Explore services</ButtonLink>
      </Reveal>
      <div className="service-row-list">
        {allServices.map((service, i) => (
          <Reveal key={service.slug} delay={i * 0.045}>
            <Link className="service-row" to={`/services/${service.slug}`}>
              <span className="service-row-number">{i + 1}</span>
              <h3>{service.title}</h3>
              <span className="service-row-tag">{service.tag}</span>
              <span className="service-row-more">Explore service</span>
              <ArrowUpRight size={20} strokeWidth={1.2} />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Network({ onQuote }: { onQuote: () => void }) {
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
            <NetworkGlobe region={active} regionName={regions[active].name} />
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

function Tracking() {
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
    <section
      id="track"
      className="tracking wrap"
      aria-labelledby="tracking-title"
    >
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
            Enter your booking reference. Our team will help you find the latest
            confirmed update.
          </p>
        </div>
        <div className="tracking-visual">
          <TrackingAnimation />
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
                aria-describedby={
                  error ? "tracking-help tracking-error" : "tracking-help"
                }
                required
              />
            </div>
            {error && (
              <p className="form-error" id="tracking-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-light tracking-submit"
              type="submit"
            >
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
            <span>
              Prefer a person? <strong>{phone}</strong>
            </span>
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
        <Link to="/contact" className="text-link">
          Ask us something else
          <span className="link-line" />
        </Link>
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

type Modal = { type: "gallery"; index: number } | null;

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

const scrollPositions = new Map<string, number>();
const pageTitles: Record<string, string> = {
  "/": "Your ambition. In motion.",
  "/services": "Our services",
  "/about": "The Routeco approach",
  "/network": "Our global network",
  "/tracking": "Shipment updates",
  "/contact": "Contact our team",
  "/booking": "Request a freight quote",
  "/gallery": "Freight in focus",
};

function PageFrame({
  children,
  path,
  hash,
  historyKey,
  navigationType,
}: {
  children: ReactNode;
  path: string;
  hash: string;
  historyKey: string;
  navigationType: string;
}) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const service = allServices.find(
      (item) => path === `/services/${item.slug}`,
    );
    document.title = `Routeco — ${pageTitles[path] || service?.title || "Page not found"}`;
    const frame = requestAnimationFrame(() => {
      let target: HTMLElement | null = null;
      if (hash) {
        try {
          target = document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
          /* Invalid fragments use the top. */
        }
      }
      if (target)
        target.scrollIntoView({ block: "start", behavior: "instant" });
      else
        window.scrollTo({
          top:
            navigationType === "POP" ? scrollPositions.get(historyKey) || 0 : 0,
          behavior: "instant",
        });
      document.getElementById("main")?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      scrollPositions.set(historyKey, window.scrollY);
    };
  }, [path, hash, historyKey, navigationType]);
  return (
    <motion.div
      className="page-frame"
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
      transition={{ duration: reduced ? 0 : 0.38, ease }}
    >
      {children}
    </motion.div>
  );
}

function App({ onHeroReady }: { onHeroReady: () => void }) {
  const [modal, setModal] = useState<Modal>(null);
  const scrollEngine = useRef<Lenis | null>(null);
  const reduced = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const pagePath = location.pathname.replace(/\/+$/, "") || "/";
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: { offset: -95 },
      autoRaf: true,
    });
    scrollEngine.current = lenis;
    return () => {
      lenis.destroy();
      scrollEngine.current = null;
    };
  }, [reduced]);
  useEffect(() => {
    scrollEngine.current?.reset();
  }, [location.key]);
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);
  useEffect(() => {
    setModal(null);
    if (location.pathname !== "/") onHeroReady();
  }, [location.pathname, onHeroReady]);
  const openQuote = () => navigate("/booking");
  return (
    <div className="site-shell">
      <SilkBackground />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <motion.div
        className="scroll-progress"
        style={{ scaleX: scrollYProgress }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait">
          <PageFrame
            key={pagePath}
            path={pagePath}
            hash={location.hash}
            historyKey={location.key}
            navigationType={navigationType}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <>
                    <Hero onReady={onHeroReady} />
                    <div
                      className="brand-strip"
                      aria-label="Reach. Resolve. Revolutionize."
                    >
                      <div className="brand-strip-track" aria-hidden="true">
                        {Array.from({ length: 4 }, (_, i) => (
                          <span key={i}>
                            REACH <span className="strip-symbol">✳</span>{" "}
                            RESOLVE <span className="strip-symbol">✳</span>{" "}
                            REVOLUTIONIZE{" "}
                            <span className="strip-symbol">✳</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <Approach />
                    <SelectedFreight />
                    <Services />
                    <StatsBand />
                    <PromiseSection />
                    <ClientTestimonials />
                    <Network onQuote={openQuote} />
                    <Tracking />
                    <FAQ />
                    <ContactBanner />
                  </>
                }
              />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route
                path="/gallery"
                element={
                  <GalleryPage
                    onOpen={(index) => setModal({ type: "gallery", index })}
                  />
                }
              />
              <Route
                path="/network"
                element={
                  <>
                    <PageHeading
                      label="Dubai roots. Global reach."
                      title="A world of connections."
                      description="From the Gulf to the world’s trading gateways, we bring the right people and routes together for your cargo."
                    />
                    <Network onQuote={openQuote} />
                    <ContactBanner />
                  </>
                }
              />
              <Route
                path="/tracking"
                element={
                  <>
                    <PageHeading
                      label="Stay connected to your cargo"
                      title="Every shipment. In view."
                      description="Have your booking reference ready. Our team can check your shipment file and share the latest confirmed details."
                    />
                    <Tracking />
                    <ContactBanner />
                  </>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </PageFrame>
        </AnimatePresence>
      </main>
      <SiteFooter />
      <PrivacyBanner />
      <Suspense fallback={null}><ChatWidget /></Suspense>
      {modal && (
        <Dialog
          title="Routeco image gallery"
          onClose={() => setModal(null)}
          wide
        >
          <EditorialGallery initialIndex={modal.index} />
        </Dialog>
      )}
    </div>
  );
}

export default App;
