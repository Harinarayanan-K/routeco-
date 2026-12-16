import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { allServices, email, phone } from "./siteContent";
import { editorialCollection, editorialImages } from "./editorialMedia";
import {
  ButtonLink,
  ContactBanner,
  ImageReveal,
  PageHeading,
  Reveal,
} from "./PageComponents";
import { ContactForm, QuoteForm } from "./EnquiryForms";
import { CharacterReveal, WordReveal } from "./TextReveal";
import { readChatQuote } from "./chatQuote";

export function ServicesPage() {
  return (
    <>
      <PageHeading
        label="Capabilities"
        title="Six services. One standard."
        description="From a single pallet to an exceptional load, every service is handled with the same care, clear communication, and attention to detail."
      />
      <div className="service-chapters wrap">
        {allServices.map((service, i) => (
          <article
            className="service-chapter"
            id={service.slug}
            key={service.slug}
          >
            <Link
              to={`/services/${service.slug}`}
              className="service-chapter-media"
              aria-label={`Explore ${service.title}`}
            >
              <ImageReveal image={service.image} eager={i === 0} />
              <span className="image-action">
                <ArrowUpRight size={22} />
              </span>
            </Link>
            <Reveal className="service-chapter-copy">
              <div className="chapter-title">
                <h2>
                  <Link to={`/services/${service.slug}`}>{service.title}</Link>
                </h2>
                <span className="chapter-number">0{i + 1}</span>
              </div>
              <p className="eyebrow">{service.tag}</p>
              <p>{service.detail}</p>
              <div className="chapter-includes">
                <span className="eyebrow">What we handle</span>
                <p>{service.features.join(" · ")}</p>
              </div>
              <div className="chapter-actions">
                <ButtonLink
                  to={`/booking?service=${encodeURIComponent(service.title)}`}
                >
                  Enquire about this service
                </ButtonLink>
                <Link to={`/services/${service.slug}`} className="text-link">
                  Explore service
                  <span className="link-line" />
                </Link>
              </div>
            </Reveal>
          </article>
        ))}
      </div>
      <ContactBanner />
    </>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const service = allServices.find((item) => item.slug === slug);
  if (!service) return <NotFoundPage />;
  return (
    <>
      <PageHeading
        label={`Services / ${service.title}`}
        title={service.title}
        description={service.text}
      />
      <section className="service-detail-layout wrap">
        <ImageReveal image={service.image} eager focusable />
        <Reveal className="service-detail-copy">
          <p className="eyebrow">{service.tag}</p>
          <h2>A considered way forward.</h2>
          <p>{service.detail}</p>
          <ul className="service-feature-list">
            {service.features.map((feature) => (
              <li key={feature}>
                <Check size={17} strokeWidth={1.3} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <ButtonLink
            to={`/booking?service=${encodeURIComponent(service.title)}`}
            light
          >
            Discuss your shipment
          </ButtonLink>
          <Link className="text-link" to="/services">
            All services
            <span className="link-line" />
          </Link>
        </Reveal>
      </section>
      <section className="related-services section wrap">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">The rest of the journey</p>
            <h2>
              <CharacterReveal text="Connected services." />
            </h2>
          </div>
        </Reveal>
        <div className="related-grid">
          {allServices
            .filter((item) => item.slug !== slug)
            .slice(0, 3)
            .map((item) => (
              <Link
                to={`/services/${item.slug}`}
                className="related-card"
                key={item.slug}
              >
                <ImageReveal image={item.image} />
                <div>
                  <h3>{item.title}</h3>
                  <ArrowUpRight size={20} />
                </div>
                <p>{item.text}</p>
              </Link>
            ))}
        </div>
      </section>
      <ContactBanner />
    </>
  );
}

export function ContactPage() {
  return (
    <>
      <PageHeading label="Contact" title="Say hello." />
      <section
        className="contact-page-grid page-content wrap"
        aria-label="Contact Routeco"
      >
        <Reveal className="contact-directory">
          <div>
            <p className="eyebrow">General enquiries</p>
            <a href={`mailto:${email}`}>
              {email}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div>
            <p className="eyebrow">Your next shipment</p>
            <Link to="/booking">
              Request a freight quote
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <div>
            <p className="eyebrow">Shipment updates</p>
            <Link to="/tracking">
              Have your booking reference ready
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <div>
            <p className="eyebrow">Phone</p>
            <a href="tel:+97143412551">
              {phone}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div>
            <p className="eyebrow">Find us</p>
            <address>
              Office 334, The European Business Centre
              <br />
              Dubai Investment Park 1<br />
              Dubai, United Arab Emirates · P.O. Box 449231
            </address>
          </div>
          <div>
            <p className="eyebrow">Hours</p>
            <p>Mon–Sat, 9am–6pm Dubai time (GST)</p>
          </div>
        </Reveal>
        <Reveal className="contact-page-form" delay={0.15}>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}

const bookingSteps = [
  {
    title: "You share",
    text: "Tell us what you’re shipping, where it’s going, and when it needs to arrive.",
  },
  {
    title: "We plan",
    text: "Our team reviews your cargo and considers the route, documents, and handling it needs.",
  },
  {
    title: "You decide",
    text: "We’ll discuss the options and prepare a clear quote before you commit to the shipment.",
  },
];

export function BookingPage() {
  const [params] = useSearchParams();
  const location = useLocation();
  const chatQuote = readChatQuote(location.state?.chatQuote);
  const requested = params.get("service");
  const service = allServices.find((item) => item.title === requested)?.title || chatQuote?.service;
  return (
    <>
      <PageHeading
        label="Your next move starts here"
        title="Tell us about your shipment."
      />
      <section
        className="booking-page-grid page-content wrap"
        aria-label="Plan your shipment"
      >
        <aside className="booking-steps">
          {bookingSteps.map((step, i) => (
            <Reveal className="booking-step" key={step.title} delay={i * 0.1}>
              <span className="eyebrow step-number">0{i + 1}</span>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </Reveal>
          ))}
          <a className="booking-email" href={`mailto:${email}`}>
            Prefer email? {email}
            <ArrowUpRight size={16} />
          </a>
        </aside>
        <Reveal className="booking-page-form" delay={0.15}>
          <QuoteForm key={location.key} service={service} initialDraft={chatQuote || {}} />
        </Reveal>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <PageHeading
        label="The Routeco approach"
        title="Every mile. Personally handled."
        description="A freight forwarding team based in Dubai, with a belief that moving cargo should move your business forward."
      />
      <section className="about-story wrap">
        <Reveal>
          <h2>Our approach</h2>
        </Reveal>
        <Reveal className="about-story-copy">
          <p>
            Across borders, ports, and time zones, a shipment passes through
            many hands. We bring those connections together with one team that
            understands your cargo and keeps the details in view.
          </p>
          <p>
            From air and sea freight to road transport, customs clearance,
            warehousing, and project cargo, we build the route around your
            priorities.
          </p>
          <blockquote>
            <WordReveal text="One point of contact. Considered routes. No loose ends." />
          </blockquote>
          <p>
            Our home is Dubai. Our work connects the UAE and the Gulf with Asia,
            Europe, Africa, and the Americas through carrier services and our
            agent network.
          </p>
          <ButtonLink to="/contact">Meet your logistics partner</ButtonLink>
        </Reveal>
      </section>
      <div className="about-values section wrap">
        {[
          [
            "Care",
            "One person owns your file from booking to delivery. Someone who knows your cargo, and knows your name.",
          ],
          [
            "Clarity",
            "A clear quote before you commit. Straight answers when you ask. Updates when something changes.",
          ],
          [
            "Coordination",
            "Documents checked. Handover coordinated. Every small thing considered, so the big things keep moving.",
          ],
        ].map(([title, text], i) => (
          <Reveal className="about-value" key={title} delay={i * 0.12}>
            <span className="eyebrow step-number">0{i + 1}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </Reveal>
        ))}
      </div>
      <section className="about-feature wrap">
        <ImageReveal image={editorialImages.warehouse} focusable />
        <Reveal>
          <p className="eyebrow">Room for what comes next</p>
          <h2>
            <CharacterReveal text="A team for the whole journey." />
          </h2>
          <p>
            Collection, transport, customs, and delivery. We connect each stage
            so your cargo can keep moving.
          </p>
          <ButtonLink to="/services">Explore our services</ButtonLink>
        </Reveal>
      </section>
      <ContactBanner />
    </>
  );
}

export function SelectedFreight() {
  return (
    <section className="selected-freight section wrap">
      <Reveal className="section-heading">
        <div>
          <p className="eyebrow">A considered view — 01</p>
          <h2>
            <CharacterReveal text="Possibility, in motion." />
          </h2>
        </div>
        <ButtonLink to="/gallery">Explore our world</ButtonLink>
      </Reveal>
      <div className="selected-freight-grid">
        {[allServices[0], allServices[1], allServices[2], allServices[4]].map(
          (service, i) => (
            <Reveal
              className="service-card"
              key={service.slug}
              delay={(i % 2) * 0.13}
            >
              <Link
                className="service-card-button"
                to={`/services/${service.slug}`}
                aria-label={`Explore ${service.title}`}
              >
                <div className="service-image">
                  <ImageReveal image={service.image} />
                  <div className="service-image-shade" />
                  <span className="service-tag">{service.tag}</span>
                  <span className="service-open">
                    <ArrowUpRight size={20} />
                  </span>
                </div>
                <div className="service-info">
                  <h3>{service.title}</h3>
                  <span>
                    0{i + 1} <ArrowUpRight size={15} />
                  </span>
                </div>
                <p>{service.text}</p>
              </Link>
            </Reveal>
          ),
        )}
      </div>
    </section>
  );
}

export function GalleryPage({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <>
      <PageHeading
        label="Freight — a visual collection"
        title="The world we connect."
        description="An illustrative view of the routes, cargo, and connections behind every shipment. Explore the collection."
      />
      <section className="gallery-page page-content wrap">
        <Reveal className="gallery-index">
          <span>08 images · Six services</span>
          <span>
            Explore the collection <ArrowDown size={14} />
          </span>
        </Reveal>
        <div className="gallery-page-grid">
          {editorialCollection.map((image, index) => (
            <Reveal key={image.src} delay={(index % 2) * 0.1}>
              <button
                className="gallery-card"
                onClick={() => onOpen(index)}
                aria-label={`View ${image.title}`}
              >
                <ImageReveal image={image} eager={index < 2} />
                <div>
                  <h2>{image.title}</h2>
                  <ArrowUpRight size={22} />
                </div>
                <span className="eyebrow">
                  {String(index + 1).padStart(2, "0")} / 08
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>
      <ContactBanner />
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <PageHeading
        label="404 — Route not found"
        title="Let’s find your way."
        description="This page isn’t on our network. Let’s get you back to a useful starting point."
      />
      <div className="not-found-links wrap page-content">
        <ButtonLink to="/" light>
          Back to Routeco
        </ButtonLink>
        <ButtonLink to="/services">Explore services</ButtonLink>
      </div>
    </>
  );
}
