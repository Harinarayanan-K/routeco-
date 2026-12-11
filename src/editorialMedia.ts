export type EditorialImage = {
  src: string;
  thumb: string;
  title: string;
  alt: string;
  width: number;
  height: number;
};

export const editorialImages = {
  hero: {
    src: "/images/editorial-v3/hero-film-v5.jpg",
    thumb: "/images/editorial-v3/hero-film-v5-thumb.jpg",
    title: "Where possibility connects.",
    alt: "A silver truck and cargo cartons carrying the Routeco emblem and name at a gray harbor terminal",
    width: 1672,
    height: 941,
  },
  air: {
    src: "/images/editorial-v3/air-branded-v4.jpg",
    thumb: "/images/editorial-v3/air-branded-v4-thumb.jpg",
    title: "Lift, considered.",
    alt: "A Routeco-branded cargo-aircraft engine and fuselage beside a loading platform on a silver-gray airport apron",
    width: 1122,
    height: 1402,
  },
  sea: {
    src: "/images/editorial-v3/sea-branded-v4.jpg",
    thumb: "/images/editorial-v3/sea-branded-v4-thumb.jpg",
    title: "The quiet scale of global trade.",
    alt: "A container vessel with Routeco lettering and emblem on its bow, crossing blue-gray water",
    width: 1122,
    height: 1402,
  },
  road: {
    src: "/images/editorial-v3/road-branded-v4.jpg",
    thumb: "/images/editorial-v3/road-branded-v4-thumb.jpg",
    title: "The road ahead.",
    alt: "A satin-silver truck with Routeco branding on its trailer and cab, following a curved elevated road through a Gulf industrial landscape",
    width: 1122,
    height: 1402,
  },
  customs: {
    src: "/images/editorial-v3/customs.jpg",
    thumb: "/images/editorial-v3/customs-thumb.jpg",
    title: "The details that protect a journey.",
    alt: "Gloved hands carefully inspecting the security seal on a brushed silver cargo container",
    width: 1672,
    height: 941,
  },
  warehouse: {
    src: "/images/editorial-v3/warehouse.jpg",
    thumb: "/images/editorial-v3/warehouse-thumb.jpg",
    title: "A place for everything.",
    alt: "An ordered warehouse aisle with steel racks, skylights, pallets and a distant forklift",
    width: 1672,
    height: 941,
  },
  project: {
    src: "/images/editorial-v3/project.jpg",
    thumb: "/images/editorial-v3/project-thumb.jpg",
    title: "Exceptional cargo. Exacting care.",
    alt: "A precision-machined turbine rotor lifted above a transport platform at an industrial quay",
    width: 1672,
    height: 941,
  },
  horizon: {
    src: "/images/editorial-v3/horizon.jpg",
    thumb: "/images/editorial-v3/horizon-thumb.jpg",
    title: "Beyond the horizon.",
    alt: "Repeating harbor cranes receding into soft silver-gray sea haze",
    width: 1817,
    height: 866,
  },
} as const satisfies Record<string, EditorialImage>;

export const heroFilm: { src: string | null } = { src: "/videos/hero-truck.mp4" };

export const editorialCollection: readonly EditorialImage[] =
  Object.values(editorialImages);
