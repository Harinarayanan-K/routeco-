import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Mail } from "lucide-react";
import { email, allServices } from "./siteContent";

type Enquiry = { subject: string; body: string };
const read = (data: FormData, key: string) =>
  String(data.get(key) || "").trim();
const draftFrom = (data: FormData) =>
  Object.fromEntries(
    Array.from(data.entries(), ([key, value]) => [key, String(value)]),
  );

function PreparedEnquiry({
  enquiry,
  onEdit,
  editLabel = "Edit shipment details",
}: {
  enquiry: Enquiry;
  onEdit: () => void;
  editLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${enquiry.subject}\n\n${enquiry.body}`,
      );
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }
  return (
    <div className="quote-prepared" aria-live="polite">
      <span className="prepared-check">
        <Check size={25} />
      </span>
      <p className="eyebrow">The first step, taken.</p>
      <h2 tabIndex={-1} ref={heading}>
        Your enquiry
        <br />
        is ready.
      </h2>
      <p className="body-muted">
        Review your details below, then open your email app to send them to{" "}
        {email}. Nothing has been sent yet.
      </p>
      <pre className="enquiry-preview">{enquiry.body}</pre>
      <a
        className="button button-light"
        href={`mailto:${email}?subject=${encodeURIComponent(enquiry.subject)}&body=${encodeURIComponent(enquiry.body)}`}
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
      <button className="text-link back-to-form" onClick={onEdit}>
        {editLabel}
        <span className="link-line" />
      </button>
    </div>
  );
}

export function QuoteForm({
  service = "Not sure — please advise",
  initialDraft = {},
}: {
  service?: string;
  initialDraft?: Record<string, string>;
}) {
  const [prepared, setPrepared] = useState<Enquiry | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>(initialDraft);
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setDraft(draftFrom(data));
    const get = (key: string) => read(data, key);
    setPrepared({
      subject: `Freight enquiry — ${get("origin")} to ${get("destination")}`,
      body: `Hello Routeco,\n\nI would like a quote for the following shipment.\n\nName: ${get("name")}\nEmail: ${get("email")}\nCompany: ${get("company") || "Not specified"}\nService: ${get("service")}\nPreferred departure: ${get("date") || "To be discussed"}\nFrom: ${get("origin")}\nTo: ${get("destination")}\n\nCargo details:\n${get("cargo")}\n\nPlease let me know the recommended route, estimated timing, and pricing.\n\nThank you,\n${get("name")}`,
    });
  }
  if (prepared)
    return (
      <PreparedEnquiry enquiry={prepared} onEdit={() => setPrepared(null)} />
    );
  return (
    <form
      className="quote-form reference-form"
      onSubmit={prepare}
      aria-label="Request a freight quote"
    >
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
              aria-label="Service"
              defaultValue={draft.service || service}
            >
              <option>Not sure — please advise</option>
              {allServices.map((item) => (
                <option key={item.slug}>{item.title}</option>
              ))}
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
        Preferred departure <span className="optional">(optional)</span>
        <input name="date" type="date" defaultValue={draft.date} />
      </label>
      <label>
        Cargo details
        <textarea
          name="cargo"
          defaultValue={draft.cargo}
          placeholder="What are you shipping? Include weight, dimensions, and preferred dates if you know them."
          required
          rows={5}
          maxLength={1800}
        />
      </label>
      <p className="form-help">
        Review your enquiry, then send it through your email app.
      </p>
      <button className="button button-light" type="submit">
        Prepare my enquiry
        <ArrowUpRight size={15} />
      </button>
    </form>
  );
}

export function ContactForm() {
  const [prepared, setPrepared] = useState<Enquiry | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setDraft(draftFrom(data));
    setPrepared({
      subject: `Website enquiry — ${read(data, "name")}`,
      body: `Hello Routeco,\n\n${read(data, "message")}\n\nName: ${read(data, "name")}\nEmail: ${read(data, "email")}`,
    });
  }
  if (prepared)
    return (
      <PreparedEnquiry
        enquiry={prepared}
        onEdit={() => setPrepared(null)}
        editLabel="Edit message"
      />
    );
  return (
    <form
      className="quote-form reference-form"
      onSubmit={prepare}
      aria-label="Quick message"
    >
      <h2 className="form-title">Quick message</h2>
      <div className="form-row">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            defaultValue={draft.name}
            placeholder="Your name"
            required
            maxLength={100}
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={draft.email}
            placeholder="you@company.com"
            required
            maxLength={150}
          />
        </label>
      </div>
      <label>
        Message
        <textarea
          name="message"
          defaultValue={draft.message}
          placeholder="What can we help you move?"
          required
          rows={6}
          maxLength={1800}
        />
      </label>
      <p className="form-help">
        Review your message, then send it through your email app.
      </p>
      <button className="button button-light" type="submit">
        Prepare message
        <ArrowUpRight size={15} />
      </button>
    </form>
  );
}
