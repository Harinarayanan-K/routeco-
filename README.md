# Routeco — Your ambition. In motion.

A responsive React and TypeScript website for Routeco Shipping L.L.C. The visual direction preserves the original Michroma and Lato typography, neutral gray and silver palette, logos, and branded freight media, with an editorial composition inspired by Obscura Studio.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

The production output is `dist/`. All fonts, images, and video are served locally. The hero loads the supplied silver-truck video from `public/videos/hero-truck.mp4` first, muted and looping. The loading screen waits for its first decoded frame, with a two-second deadline so slow media cannot block the page. The still image loads only when the video fails, autoplay is unavailable, or reduced-motion or data-saving preferences are enabled. The global motion control pauses the video; offscreen or hidden playback also pauses. No external asset hosts, analytics, credentials, or runtime environment variables are required.

## Stack and interaction

- React 19, TypeScript, and Vite 8.
- An initial Routeco icon loader is present in the first HTML response. A thin ring animates around the brand mark while the hero video and primary fonts load; a 2-second readiness deadline keeps the site usable if an asset stalls. The hero entrance begins when the app mounts, the loader fades away once the first frame is ready, and direct section links are restored. Reduced motion uses a still icon and hero image with immediate dismissal when ready.
- Motion for character entrances, blurred word reveals, hero parallax, and route animations; Lenis for smooth desktop scrolling.
- A WebGL2 liquid-gradient background calibrated to the supplied reference: seed 648, the original turbulence and wave settings, a neutral gray OKLab color ramp, and pause/resume controls. It evaluates the reference’s 13,000px document coordinates while rendering only the visible viewport. Pointer distortion is disabled, as in the reference. Its drift runs at roughly one quarter of the original reference speed, with a softly blurred 26% opacity layer over a medium-dark gray surface (#4c4c4c) with faint silver highlights. Rendering follows the browser’s native animation frames at a capped resolution for smooth movement, stops when the tab is hidden, and uses a still frame for reduced-motion or data-saving preferences. A CSS fallback covers browsers without WebGL.
- Responsive layouts, keyboard-operable tabs, native modal dialogs with focus restoration, native FAQ disclosures, an eight-image gallery with keyboard navigation, and reduced-motion support.
- Service details for air, sea, and road freight, customs clearance, warehousing, and project cargo.
- Campaign images show restrained natural color at rest and reveal full color on hover or keyboard focus; interactive elements use the reference’s lime accent during hover and focus. The baseline theme uses neutral gray with lighter silver-gray panels, deeper feature sections, and silver typography.
- A scroll-led shipment story, “Every mile. Personally handled.”, with Collection, Transport, Customs, and Delivery stages. Desktop uses sticky editorial imagery, soft image and caption transitions, a drawn progress line, and keyboard-accessible stage navigation. Mobile shows every stage inline with its own image. Global pause and reduced-motion preferences remove the image transitions; changes to the reduced-motion preference also take effect while the page is open.
- Refined service-card interactions share a 700ms easing curve, 2.5% image zoom, natural-color reveal, and rising captions. Keyboard focus receives the same treatment; touch screens and reduced-motion visitors see captions without requiring hover.
- A regional network explorer grounded in the existing Routeco trade-lane descriptions. The section contains an original rotating 3D-projected dotted globe, inspired by the supplied motion clip. Selecting a region smoothly turns its route into view and draws a silver trade lane from Dubai, with endpoint markings and a travelling marker. The Africa & Americas tab highlights representative African and American gateways. Region tabs also update the accompanying trade-lane text. Surrounding icons, orbital rings, and decorative labels are omitted. Rendering stops outside the viewport or when the tab is hidden; global pause, reduced-motion, and data-saving preferences show a still frame. The globe is illustrative.

## Enquiries and shipment updates

Quote details are prepared locally for review. The visitor then chooses to open their email application and send the enquiry to `info@routeco.ae`; a copy option is also provided. The website itself does not send or store enquiries.

The supplied tracking reference uses a sample status rather than a live operations API. This redesign validates the booking reference and prepares an update request to Routeco instead of presenting invented tracking results. A live status lookup and direct form delivery will require the company's actual backend/API credentials and integration contract.

Contact details, business hours, services, and trade regions were taken from the supplied Routeco website. Marketing copy was rewritten for the new design. No customer counts, testimonials, awards, or performance statistics were invented.

## Verification

With a preview server running:

```sh
npm run test:browser
npm run test:motion
npm run test:editorial
npm run test:loader
npm run test:tracking-animation
```

The Playwright check uses an installed Google Chrome browser by default. Set `ROUTECO_BROWSER_CHANNEL` for another supported installed channel and `ROUTECO_TEST_URL` for another preview URL. Checks cover responsive overflow, asset loading, quote preparation, service dialogs, focus restoration, network tabs, shipment reference validation, FAQs, mobile navigation, and reduced motion. The motion check also verifies staggered character timing, completed word reveals, WebGL rendering, pause/resume, and reduced-motion behavior. It checks the production background for slow drift, neutral gray color, medium-dark surface luminance and low visual contrast, then temporarily applies the original reference speed, palette and unblended presentation inside the test browser to compare animation geometry against three reference frames at 0, 5, and 12 seconds. The neutral gray palette is preserved in production. The network globe is checked separately for moving rendered frames, route reveal and markings for all four regions, absence of surrounding decoration, global pause/resume, mobile layout, and reduced motion. Fixture provenance is recorded in `scripts/fixtures/liquid/provenance.json`. Screenshots are saved in the ignored `artifacts/` directory.

## Reference and assets

- Brand, service and contact information: https://routeco.animatech.solutions/
- Original tracking reference: https://routeco.animatech.solutions/track
- Layout and motion inspiration: https://obscurastudio.framer.website/
- Original brand assets: Routeco's supplied website, downloaded from its public `/__l5e/assets-v1/` paths.
- Complete original editorial collection: eight images created with built-in image generation for the hero, air, sea, road, customs, warehousing, project cargo, and closing panorama. Full-resolution PNGs and exact prompts are in `assets/editorial-v3/`; optimized website JPEGs and thumbnails are in `public/images/editorial-v3/`. The typed image catalog is `src/editorialMedia.ts`. These are illustrative campaign images, not verified photographs of Routeco-owned vessels or facilities.
- Previous photos, video clips, and captions are retained outside the public directory in `assets/archive/pre-editorial-v3/` and are excluded from the deployed site. The brand logos and original typography are retained.
- Fonts: Michroma and Lato, served locally from the versions provided by Google Fonts.

The site is configured for a private Sites deployment in `.openai/hosting.json`.

The editorial check verifies the service-card color and caption behavior for pointer, keyboard, and touch; all four shipment stages; sticky image positioning; stage navigation; line progress; mobile image loading; and live reduced-motion changes. The ambient-motion check measures low-contrast moving folds independently from the approved static silver lighting.

The current direction balances the client’s gray brand requirement with a dark presentation: #4c4c4c main surfaces, lighter #626262–#696969 panels, and deeper #343434 globe and footer sections. All surface colors are neutral grays. Silver type, restrained photographic color, lime interaction accents, and the established animation behavior are preserved.

The air, road, and sea photographs now use branded v4 edits with Routeco’s supplied wordmark and emblem integrated into the aircraft, truck, and vessel surfaces. The edits preserve the existing composition and color grade. Full-resolution PNGs and exact built-in image-generation prompts are stored in `assets/editorial-branded-v4/`; optimized JPEGs and thumbnails use sibling `*-branded-v4` filenames in `public/images/editorial-v3/`. The catalog applies these variants to service cards, service dialogs, the image gallery, and the shipment journey. The unbranded originals are retained.

The shipment-update panel includes an original silver-gray SVG delivery illustration inspired by the supplied replacement reference clip: parcels settle onto a branded truck in front of a phone map, with a moving route marker and gently rotating wheels. It is decorative; the existing reference-update form continues to prepare an email request. Local and global motion controls pause both CSS and SVG animation, offscreen/hidden illustrations stop animating, and reduced-motion or data-saving preferences show a still composition. No reference video or watermark is embedded.

The tracking section uses one coordinated split layout: a clear shipment heading, reference input and full-width action on the left, and the delivery illustration on a matching gray panel to the right. Mobile presents the introduction, artwork, and form in reading order. The helper text, validation, prepared request, and phone contact share the same silver typography and borders. Submitting a reference still prepares the existing email update request.
