export type ClientTestimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatarSrc?: string;
  isDemo?: boolean;
};

// Fictional demo content requested for the design preview. Replace with approved client feedback.
export const clientTestimonials: readonly ClientTestimonial[] = [
  {
    id: "demo-alex-morgan",
    quote:
      "From our first enquiry to the final delivery, everything felt connected. Clear communication and careful coordination made the whole shipment easier to manage.",
    name: "Alex Morgan",
    role: "Operations manager",
    avatarSrc: "/images/testimonials/demo-alex-morgan.jpg",
    isDemo: true,
  },
  {
    id: "demo-samira-khan",
    quote:
      "We always knew who to speak to and what would happen next. Having one team coordinate the freight and paperwork made a real difference.",
    name: "Samira Khan",
    role: "Business owner",
    avatarSrc: "/images/testimonials/demo-samira-khan.jpg",
    isDemo: true,
  },
  {
    id: "demo-daniel-reed",
    quote:
      "Our cargo needed a considered approach. The team helped us understand the options and kept the details clear from collection through to handover.",
    name: "Daniel Reed",
    role: "Supply chain coordinator",
    avatarSrc: "/images/testimonials/demo-daniel-reed.jpg",
    isDemo: true,
  },
];
