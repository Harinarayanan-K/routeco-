import { allServices, email, phone } from "./siteContent";
import { unsureService } from "./chatQuote";
import type { ChatQuote } from "./chatQuote";

export type ChatAction = { label: string; command?: string; to?: string; href?: string; quote?: ChatQuote };
export type ChatReply = { text: string; actions?: ChatAction[]; summary?: ChatQuote };
export type QuoteFlow = { step: "service" | "origin" | "destination" | "cargo"; draft: Partial<ChatQuote> } | null;
export type ChatMessage = ChatReply & { id: number; role: "assistant" | "user" };

export const startActions: ChatAction[] = [
  { label: "Plan a shipment", command: "quote" },
  { label: "Explore services", command: "services" },
  { label: "Shipment update", command: "tracking" },
  { label: "Talk to our team", command: "contact" },
];
const modeActions: ChatAction[] = [
  ...allServices.map(service => ({ label: service.title, command: `mode:${service.slug}` })),
  { label: "Not sure yet", command: "mode:unsure" },
];
const serviceActions = allServices.map(service => ({ label: service.title, command: `service:${service.slug}` }));
const teamActions: ChatAction[] = [
  { label: "Email our team", href: `mailto:${email}` },
  { label: "Call Routeco", href: "tel:+97143412551" },
  { label: "Contact details", to: "/contact" },
];

export function welcomeReply(slug?: string): ChatReply {
  const service = allServices.find(item => item.slug === slug);
  return {
    text: service
      ? `Exploring ${service.title.toLowerCase()}? I’m Routeco’s automated assistant. I can explain the service, help prepare a quote, or connect you with our team.`
      : "Hello. I’m Routeco’s automated assistant. Let’s find the right next step for your cargo.",
    actions: startActions,
  };
}

function quoteQuestion(flow: NonNullable<QuoteFlow>): ChatReply {
  switch (flow.step) {
    case "service": return { text: "Which service do you need? You can choose a service or let our team advise.", actions: modeActions };
    case "origin": return { text: `Let’s plan your ${flow.draft.service === unsureService ? "shipment" : flow.draft.service?.toLowerCase() + " shipment"}. Where will we collect the cargo? Please include the city and country.`, actions: [{ label: "Cancel quote", command: "cancel" }] };
    case "destination": return { text: "Where is it going? Please include the destination city and country.", actions: [{ label: "Cancel quote", command: "cancel" }] };
    case "cargo": return { text: "What are you shipping? Share the goods, approximate weight or dimensions, and preferred date if you know them. Please leave out sensitive documents or payment details.", actions: [{ label: "Cancel quote", command: "cancel" }] };
  }
}

function identifyService(text: string) {
  const patterns = [
    /\b(air|airfreight|plane|flight|airport)\b/, /\b(sea|ocean|ship|container|fcl|lcl|seafreight)\b/,
    /\b(road|truck\w*|land freight|roadfreight)\b/, /\b(customs|clearance|paperwork|documents?)\b/,
    /\b(warehous\w*|storage|packing|fulfilment|fulfillment)\b/, /\b(project cargo|oversiz\w*|heavy cargo|heavy lift|turbine)\b/,
  ];
  return allServices.find((_, index) => patterns[index].test(text));
}

/** Local, guided answers grounded in Routeco's service catalog. No chat API or fabricated operational data. */
export function answerChat(input: string, flow: QuoteFlow, command?: string, contextSlug?: string): { reply: ChatReply; flow: QuoteFlow } {
  const text = input.normalize("NFKC").toLowerCase().trim();
  const service = identifyService(text);
  const context = allServices.find(item => item.slug === contextSlug);
  const result = (reply: ChatReply, nextFlow = flow) => ({
    reply: nextFlow && command !== "continue" && command !== "cancel"
      ? { ...reply, actions: [...(reply.actions || []), { label: "Continue my quote", command: "continue" }] }
      : reply,
    flow: nextFlow,
  });
  if (command === "cancel" || /^(cancel|stop|never mind|nevermind)$/.test(text)) {
    return { reply: { text: "Of course. What would you like to explore instead?", actions: startActions }, flow: null };
  }
  if (command === "continue" && flow) return { reply: quoteQuestion(flow), flow };

  if (command?.startsWith("mode:") && flow?.step === "service") {
    const selected = allServices.find(item => item.slug === command.slice(5));
    const next: QuoteFlow = { step: "origin", draft: { service: selected?.title || unsureService } };
    return { reply: quoteQuestion(next), flow: next };
  }
  if (command === "quote" || command?.startsWith("quote:") || /\b(quote|quotation|price|pricing|rates?|cost|estimate|how much|charges)\b/.test(text) || /\b(want|need|like|ready|looking)\b.*\b(ship|send|move|transport|book)\b/.test(text)) {
    const selected = allServices.find(item => command === `quote:${item.slug}`) || service || context;
    const next: NonNullable<QuoteFlow> = { step: selected ? "origin" : "service", draft: selected ? { service: selected.title } : {} };
    const question = quoteQuestion(next);
    return { reply: { ...question, text: `Our team confirms pricing from the route, cargo, and timing. ${question.text}` }, flow: next };
  }
  if (command === "tracking" || /\b(track\w*|shipment update|booking reference|shipment status)\b|where (is|are).*(cargo|shipment|parcel)/.test(text)) {
    return result({ text: "For a confirmed shipment update, have your booking reference ready and send an update request to our team. I can’t access live shipment records or confirm a delivery status here.", actions: [{ label: "Request a shipment update", to: "/tracking" }, ...teamActions.slice(0, 2)] });
  }
  if (command === "contact" || /\b(human|agent|person|contact|email|telephone|phone|call|talk to|speak to|address|office|located)\b|where.*(you|routeco|based)/.test(text)) {
    return result({ text: `Our team is based in Dubai.
Email: ${email}
Phone: ${phone}
Office 334, The European Business Centre, Dubai Investment Park 1, Dubai, UAE.
Hours: Monday–Saturday, 9am–6pm Dubai time.`, actions: teamActions });
  }
  if (/\b(hours|opening|open|weekend|sunday|saturday|working time)\b/.test(text)) {
    return result({ text: "Our team’s office hours are Monday–Saturday, 9am–6pm Dubai time (GST). You can prepare an email enquiry at any time; this assistant doesn’t indicate live agent availability.", actions: teamActions.slice(0, 2) });
  }
  if (/\b(recommend|best|difference|compare|choose)\b|which.*(service|freight|mode)/.test(text)) {
    return result({ text: "Air suits urgent or high-value cargo. Sea offers full and shared container options for planned shipments. Road connects the UAE and the wider Gulf. The right choice depends on your route, size, timing, and budget—our team can advise from the details.", actions: [{ label: "Plan a shipment", command: "quote" }, { label: "Explore services", command: "services" }] });
  }
  if (command === "services" || /\b(services|what do you do|what do you offer|capabilities)\b/.test(text)) {
    return result({ text: "One point of contact for six connected services. Choose one and I’ll explain how Routeco can help.", actions: serviceActions });
  }
  if (/\b(transit time|how long|how many (days|weeks)|arrival|guarantee|delivery date|shipping time|insurance|refund|hazardous|dangerous|restricted)\b/.test(text)) {
    return result({ text: "Our team needs to check your route and cargo before confirming transit times, specialist handling, or booking terms. Please share the shipment details with them so you get an accurate answer.", actions: [{ label: "Prepare an enquiry", command: "quote" }, ...teamActions.slice(0, 2)] });
  }
  if (command?.startsWith("service:") || (service && (!flow || /\?|^(how|what|can|do|does|which|tell|explain)\b/.test(text)))) {
    const selected = command?.startsWith("service:") ? allServices.find(item => item.slug === command.slice(8)) : service;
    if (selected) return result({ text: `${selected.detail}\n\n${selected.features.join(" · ")}.`, actions: [{ label: `Explore ${selected.title.toLowerCase()}`, to: `/services/${selected.slug}` }, { label: "Plan a shipment", command: `quote:${selected.slug}` }] });
  }
  if (/\b(network|regions|countries|europe|asia|africa|america|gcc|saudi|oman|china|india|pakistan|vietnam|singapore)\b/.test(text) && !flow) {
    return result({ text: "Routeco coordinates freight from Dubai across Asia, Europe, the GCC, Africa, and the Americas through carrier services and agent partners. Availability and routing depend on your shipment; our team will confirm the options.", actions: [{ label: "Explore our network", to: "/network" }, { label: "Plan a shipment", command: "quote" }] });
  }
  if (flow) {
    if (flow.step === "service") {
      if (!service && !/\b(not sure|unsure|advise)\b/.test(text)) return { reply: quoteQuestion(flow), flow };
      const next: NonNullable<QuoteFlow> = { step: "origin", draft: { service: service?.title || unsureService } };
      return { reply: quoteQuestion(next), flow: next };
    }
    const value = input.trim();
    const limit = flow.step === "cargo" ? 1000 : 120;
    if (value.length < (flow.step === "cargo" ? 5 : 2) || value.length > limit) {
      return { reply: { ...quoteQuestion(flow), text: `Please add ${flow.step === "cargo" ? "a short cargo description" : "a city and country"} in ${limit} characters or fewer. ${quoteQuestion(flow).text}` }, flow };
    }
    const draft = { ...flow.draft, [flow.step]: value };
    if (flow.step === "cargo") {
      const quote = draft as ChatQuote;
      const body = `Hello Routeco,\n\nI would like to discuss this shipment.\n\nService: ${quote.service}\nFrom: ${quote.origin}\nTo: ${quote.destination}\nCargo: ${quote.cargo}\n\nPlease confirm the recommended route, timing, and pricing.\n\nThank you.`;
      return { reply: { text: "Your shipment outline is ready. Review it in the quote form to add your contact details, or open an email draft for our team. Nothing has been sent yet.", summary: quote, actions: [{ label: "Review quote details", to: "/booking", quote }, { label: "Open email draft", href: `mailto:${email}?subject=${encodeURIComponent("Freight enquiry")}&body=${encodeURIComponent(body)}` }] }, flow: null };
    }
    const next: NonNullable<QuoteFlow> = { step: flow.step === "origin" ? "destination" : "cargo", draft };
    return { reply: quoteQuestion(next), flow: next };
  }
  if (/^(hi|hello|hey|good (morning|afternoon|evening))[!., ]*$/.test(text)) return { reply: welcomeReply(contextSlug), flow: null };
  if (/\b(thank|thanks)\b/.test(text)) return { reply: { text: "You’re welcome. Ready whenever your next shipment is.", actions: startActions.slice(0, 2) }, flow: null };
  return { reply: { text: "I can help with Routeco’s services, shipment planning, and contact details. For confirmed rates, shipment status, or specialist requirements, our team will need to check the details.", actions: startActions }, flow: null };
}
