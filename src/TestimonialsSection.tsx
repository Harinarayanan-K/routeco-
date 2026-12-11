import { UserRound } from "lucide-react";
import { Reveal } from "./PageComponents";
import { CharacterReveal } from "./TextReveal";
import { clientTestimonials } from "./clientQuotes";
import type { ClientTestimonial } from "./clientQuotes";
import "./clientTestimonials.css";

const placeholders: readonly ClientTestimonial[] = Array.from(
  { length: 3 },
  (_, index) => ({
    id: `placeholder-${index + 1}`,
    quote: "Client feedback will appear here once approved.",
    name: "Client name",
    role: "Role · Company",
  }),
);

export default function ClientTestimonials() {
  const pending = clientTestimonials.length === 0;
  const quotes = pending ? placeholders : clientTestimonials;
  const demo = !pending && quotes.some((testimonial) => testimonial.isDemo);

  return (
    <section
      className="client-testimonials section wrap"
      id="testimonials"
      aria-labelledby="testimonials-title"
      data-content={pending ? "placeholder" : demo ? "demo" : "approved"}
    >
      <Reveal className="testimonials-heading">
        <p className="eyebrow">Kind words — 04</p>
        <h2 id="testimonials-title">
          <CharacterReveal text="Clients, quoted" />
        </h2>
        {pending && (
          <p className="testimonials-content-note">
            Awaiting approved client testimonials.
          </p>
        )}
        {demo && (
          <p className="testimonials-content-note">
            Demo feedback — fictional clients and portraits.
          </p>
        )}
      </Reveal>
      <div className="testimonials-grid">
        {quotes.map((testimonial, index) => (
          <Reveal
            className="testimonial-reveal"
            key={testimonial.id}
            delay={index * 0.12}
          >
            <figure
              className="testimonial-card"
              aria-label={
                pending
                  ? `Client testimonial placeholder ${index + 1}`
                  : testimonial.isDemo
                    ? `Demo feedback from ${testimonial.name}`
                    : undefined
              }
            >
              <blockquote>
                <p>{testimonial.quote}</p>
              </blockquote>
              <figcaption className="testimonial-attribution">
                <span className="testimonial-avatar" aria-hidden="true">
                  {testimonial.avatarSrc ? (
                    <img
                      src={testimonial.avatarSrc}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                    />
                  ) : (
                    <UserRound size={21} strokeWidth={1.2} />
                  )}
                </span>
                <div>
                  <p className="testimonial-name">{testimonial.name}</p>
                  <p className="testimonial-role">{testimonial.role}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
