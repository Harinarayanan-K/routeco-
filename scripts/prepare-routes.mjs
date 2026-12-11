import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Give every public route an HTML entry so static hosts support direct links and refreshes.
const routes = {
  services: "Our services",
  "services/air-freight": "Air freight",
  "services/sea-freight": "Sea freight",
  "services/road-freight": "Road freight",
  "services/customs-clearance": "Customs clearance",
  "services/warehousing": "Warehousing",
  "services/project-cargo": "Project cargo",
  about: "The Routeco approach",
  network: "Our global network",
  tracking: "Shipment updates",
  gallery: "Freight in focus",
  contact: "Contact our team",
  booking: "Request a freight quote",
};
const html = await readFile("dist/index.html", "utf8");
for (const [route, title] of Object.entries(routes)) {
  const directory = join("dist", route);
  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, "index.html"),
    html
      .replace(/<title>[^<]*<\/title>/, `<title>Routeco — ${title}</title>`)
      .replace(
        /(<meta property="og:title" content=")[^"]*/,
        `$1Routeco — ${title}`,
      ),
  );
}
await writeFile(
  "dist/404.html",
  html.replace(
    /<title>[^<]*<\/title>/,
    "<title>Routeco — Page not found</title>",
  ),
);
console.log(
  `Prepared ${Object.keys(routes).length} static page entries and a 404 fallback.`,
);
