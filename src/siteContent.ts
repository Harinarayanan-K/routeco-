import { editorialImages } from "./editorialMedia";
import type { EditorialImage } from "./editorialMedia";

export const email = "info@routeco.ae";
export const phone = "+971 4 341 2551";

export type Service = {
  slug: string;
  title: string;
  tag: string;
  text: string;
  image: EditorialImage;
  detail: string;
  features: string[];
};
export const services: Service[] = [
  {
    slug: "air-freight",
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
    slug: "sea-freight",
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
    slug: "road-freight",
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

export const supportServices: Service[] = [
  {
    slug: "customs-clearance",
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
    slug: "warehousing",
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
    slug: "project-cargo",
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

export const allServices = [...services, ...supportServices];
