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

The production output is `dist/`. All fonts, images, and video are served locally. The hero always uses the supplied silver-truck video from `public/videos/hero-truck.mp4`, muted, looping and inline, in both gray and black themes. It has no image fallback or poster, including with reduced-motion or data-saving preferences. Switching themes preserves the video element and playback position. The loading screen waits for its first decoded frame, with a two-second deadline so slow media cannot block the page. Blocked autoplay keeps the video mounted and retries on the next pointer or keyboard interaction. Offscreen or hidden playback pauses automatically. No animation pause/play buttons are displayed. No external asset hosts, analytics, credentials, or runtime environment variables are required.

## Pages and reference interactions

The supplied Obscura reference was inspected in a browser across its home, services, contact, booking, about, and works pages, including desktop and mobile layouts. Routeco retains its Michroma and Lato typography, neutral gray palette, supplied truck film, and logistics content while adopting the reference’s separate page navigation, editorial spacing, six numbered service rows, image-and-copy service chapters, split contact and booking layouts, shared footer, and animation patterns.

- `/` — video-first home, four-image freight collection, six service links, count-up service/region/mode/contact figures, company/trust section, client testimonials, network, shipment updates, and FAQ.
- `/services` and `/services/:slug` — six services and individual detail pages. Service enquiries open `/booking?service=...` with the correct service selected.
- `/contact` — contact directory and a quick-message form with review, copy, email, and editing.
- `/booking` — three enquiry steps and a shipment form with optional departure date.
- `/about`, `/network`, `/tracking`, and `/gallery` — dedicated approach, trade regions, shipment updates, and illustrative image collection pages.

React Router handles internal links and browser history without restarting the loading screen. Page changes use a short fade and vertical transition, update the page title, move keyboard focus to the content, and restore scroll positions. Animations run automatically across navigation; offscreen, hidden-tab, reduced-motion, and data-saving handling remain automatic. Direct section links on the home page still work. The production build writes HTML entries for the home page and 13 additional routes, plus a 404 fallback so direct links and refreshes also work on static hosts.

Animations include staggered character entrances, blurred word reveals, clipped image reveals, gentle image parallax, black-and-white-to-color hover transitions, rolling button labels, animated arrows and link underlines, service-row movement, count-up figures, expanding FAQ answers, a staggered mobile menu, and the large footer wordmark. Reduced-motion preferences remove parallax and route movement, show static text and counts, and stop animated backgrounds and illustrations. The hero video continues playing as requested. Contact and booking forms prepare email enquiries locally; they do not claim to send messages.

## Stack and interaction

- React 19, React Router 7, TypeScript, and Vite 8.
- An initial Routeco icon loader is present in the first HTML response. A thin ring animates around the brand mark while the hero video and primary fonts load; a 2-second readiness deadline keeps the site usable if an asset stalls. The hero entrance begins when the app mounts, the loader fades away once the first frame is ready, and direct section links are restored. Reduced motion uses a still loading icon with immediate dismissal when ready; the hero remains video-only.
- Motion for character entrances, blurred word reveals, hero parallax, and route animations; Lenis for smooth desktop scrolling.
- A WebGL2 liquid-gradient background calibrated to the supplied reference: seed 648, the original turbulence and wave settings, a neutral gray OKLab color ramp, and automatic motion preferences. It evaluates the reference’s 13,000px document coordinates while rendering only the visible viewport. Pointer distortion is disabled, as in the reference. Its drift runs at roughly one quarter of the original reference speed, with a softly blurred 26% opacity layer over a medium-dark gray surface (#4c4c4c) with faint silver highlights. Rendering follows the browser’s native animation frames at a capped resolution for smooth movement, stops when the tab is hidden, and uses a still frame for reduced-motion or data-saving preferences. A CSS fallback covers browsers without WebGL.
- Responsive layouts, keyboard-operable tabs, a native image-gallery dialog with focus restoration, native FAQ disclosures, an eight-image gallery with keyboard navigation, and reduced-motion support.
- Dedicated service pages for air, sea, and road freight, customs clearance, warehousing, and project cargo.
- Campaign images are fully black and white at rest and smoothly reveal their original color on hover or keyboard focus; interactive elements use the reference’s lime accent during hover and focus. The baseline theme uses neutral gray with lighter silver-gray panels, deeper feature sections, and silver typography.
- Refined service-card interactions combine a softly eased 800ms image transition, 3.5% image zoom, natural-color reveal, and rising captions. Keyboard focus receives the same treatment; touch screens and reduced-motion visitors see captions without requiring hover.
- A regional network explorer grounded in the existing Routeco trade-lane descriptions. The section contains an original rotating 3D-projected dotted globe, inspired by the supplied motion clip. Selecting a region smoothly turns its route into view and draws a silver trade lane from Dubai, with endpoint markings and a travelling marker. The Africa & Americas tab highlights representative African and American gateways. Region tabs also update the accompanying trade-lane text. Surrounding icons, orbital rings, and decorative labels are omitted. Rendering stops outside the viewport or when the tab is hidden; reduced-motion and data-saving preferences show a still frame. The globe is illustrative.

## Enquiries and shipment updates

Quote details are prepared locally for review. The visitor then chooses to open their email application and send the enquiry to `info@routeco.ae`; a copy option is also provided. The website does not automatically send enquiries or keep an enquiry database.

The supplied tracking reference uses a sample status rather than a live operations API. This redesign validates the booking reference and prepares an update request to Routeco instead of presenting invented tracking results. A live status lookup and direct form delivery will require the company's actual backend/API credentials and integration contract.

Contact details, business hours, services, and trade regions were taken from the supplied Routeco website. Marketing copy was rewritten for the new design. No customer counts, awards, or performance statistics were invented. Testimonials are explicitly labeled fictional demo content, as requested for the design preview.

## Verification

With a preview server running:

```sh
npm run test:browser
npm run test:motion
npm run test:editorial
npm run test:loader
npm run test:tracking-animation
npm run test:theme
npm run test:privacy
npm run test:chat
npm run test:chat-entrance
```

The Playwright check uses an installed Google Chrome browser by default. Set `ROUTECO_BROWSER_CHANNEL` for another supported installed channel and `ROUTECO_TEST_URL` for another preview URL. Checks cover responsive overflow, asset loading, service-page navigation, contact and quote preparation, focus restoration, network tabs, shipment reference validation, FAQs, mobile navigation, and reduced motion. The motion check also verifies staggered character timing, completed word reveals, WebGL rendering, automatic motion behavior, and reduced-motion preferences. It checks the production background for slow drift, neutral gray color, medium-dark surface luminance and low visual contrast, then temporarily applies the original reference speed, palette and unblended presentation inside the test browser to compare animation geometry against three reference frames at 0, 5, and 12 seconds. The neutral gray palette is preserved in production. The network globe is checked separately for moving rendered frames, route reveal and markings for all four regions, absence of surrounding decoration, automatic motion preferences, mobile layout, and reduced motion. Fixture provenance is recorded in `scripts/fixtures/liquid/provenance.json`. Screenshots are saved in the ignored `artifacts/` directory.

## Reference and assets

- Brand, service and contact information: https://routeco.animatech.solutions/
- Original tracking reference: https://routeco.animatech.solutions/track
- Layout and motion inspiration: https://obscurastudio.framer.website/
- Original brand assets: Routeco's supplied website, downloaded from its public `/__l5e/assets-v1/` paths.
- Complete original editorial collection: eight images created with built-in image generation for the hero, air, sea, road, customs, warehousing, project cargo, and closing panorama. Full-resolution PNGs and exact prompts are in `assets/editorial-v3/`; optimized website JPEGs and thumbnails are in `public/images/editorial-v3/`. The typed image catalog is `src/editorialMedia.ts`. These are illustrative campaign images, not verified photographs of Routeco-owned vessels or facilities.
- Previous photos, video clips, and captions are retained outside the public directory in `assets/archive/pre-editorial-v3/` and are excluded from the deployed site. The brand logos and original typography are retained.
- Fonts: Michroma and Lato, served locally from the versions provided by Google Fonts.

The site is configured for a private Sites deployment in `.openai/hosting.json`.

The editorial check verifies service-card hover and keyboard captions, subtle zoom, removal of the shipment journey, and the testimonial grid, avatar dimensions, mobile layout, and reduced-motion behavior. The loader check verifies video-only hero playback across themes, mobile, motion/data-saving preferences, slow or failed requests, autoplay recovery after interaction, and offscreen pause/resume. The ambient-motion check measures low-contrast moving folds independently from the approved static silver lighting.

The current direction balances the client’s gray brand requirement with a dark presentation: #4c4c4c main surfaces, lighter #626262–#696969 panels, and deeper #343434 globe sections. All surface colors are neutral grays. Silver type, restrained photographic color, lime interaction accents, and the established animation behavior are preserved.

The air, road, and sea photographs now use branded v4 edits with Routeco’s supplied wordmark and emblem integrated into the aircraft, truck, and vessel surfaces. The edits preserve the existing composition and color grade. Full-resolution PNGs and exact built-in image-generation prompts are stored in `assets/editorial-branded-v4/`; optimized JPEGs and thumbnails use sibling `*-branded-v4` filenames in `public/images/editorial-v3/`. The catalog applies these variants to service cards, service detail pages and the image gallery. The unbranded originals are retained.

The shipment-update panel includes an original silver-gray SVG delivery illustration inspired by the supplied replacement reference clip: parcels settle onto a branded truck in front of a phone map, with a moving route marker and gently rotating wheels. It is decorative; the existing reference-update form continues to prepare an email request. Offscreen or hidden illustrations stop animating automatically, and reduced-motion or data-saving preferences show a still composition. No local or global animation controls are displayed. No reference video or watermark is embedded.

The tracking section uses one coordinated split layout: a clear shipment heading, reference input and full-width action on the left, and the delivery illustration on a matching gray panel to the right. Mobile presents the introduction, artwork, and form in reading order. The helper text, validation, prepared request, and phone contact share the same silver typography and borders. Submitting a reference still prepares the existing email update request.

The homepage “Every mile. Personally handled.” shipment-journey section has been removed. “Clients, quoted” now follows the company/trust section, after statistics and before Global Network, matching the reference’s statistics → studio/about → testimonials sequence. It uses the reference’s three bordered cards, 24px gaps, 44px circular portraits, client attribution, and staggered entrances, with a single column on tablet and mobile. The user-requested sample feedback is stored in `src/clientQuotes.ts` with `isDemo: true`. All three cards use fictional names and feedback, paired with original black-and-white portraits generated using the built-in imagegen tool. The section clearly says “Demo feedback — fictional clients and portraits.” Lightweight 256px JPEG avatars are served locally from `public/images/testimonials/`; full-resolution PNG originals and the exact prompt set are retained in `assets/testimonials-demo-v1/`. Replace these records with approved client feedback and remove the demo flags when real endorsements are supplied.

Editorial images across the homepage, service pages, related services, about page, and gallery share an 800ms grayscale-to-color transition with subtle zoom. Standalone service/about images also support keyboard focus. On touch devices, the first photo tap reveals color; a second tap opens a linked service or gallery image. The visible hint explains the next action, tapping elsewhere restores monochrome, and service titles still navigate immediately. Standalone photos and the gallery viewer toggle color with a tap. Scrolling does not activate the reveal, and reduced motion removes the transition and zoom. The hero video keeps its existing bright presentation, while the explicitly requested black-and-white demo testimonial portraits stay monochrome.

The header includes a moon/sun theme switch. The moon enables the reference-style black theme (`#060607` canvas, charcoal surfaces, off-white copy, and lime display accents); the sun returns to the existing gray palette. After visitors accept optional preference storage, the selection persists in local storage, synchronizes between tabs, and is applied in the initial HTML before the loader appears. Without acceptance or when storage is blocked, the switch still works for the current visit. Both palettes retain the animated liquid background, image color reveals, and automatic reduced-motion behavior. `npm run test:theme` verifies persistence after acceptance, first-load colors, keyboard use, responsive header fit, cross-tab behavior, form-draft preservation, and storage fallback.

A bottom privacy banner provides equally accessible Accept and Reject optional buttons. Its expandable details explain that this site has no analytics or advertising cookies, uses optional local storage only for the theme, and remembers the consent decision to respect the visitor’s choice. Theme storage (`routeco-theme`) is not read or written before acceptance; legacy preferences are removed, and rejection or later revocation removes the saved theme. Only the decision (`routeco-consent-v1`) remains after rejection. Footer “Privacy preferences” reopens the banner without a separate policy page. Decisions synchronize between tabs and remain until changed or site data is cleared. `npm run test:privacy` covers first visits, acceptance, rejection, revocation, theme persistence, early rendering, keyboard focus, responsive touch controls, legacy cleanup, video playback, and blocked browser storage. The other interaction suites accept the banner before testing returning-visitor behavior.

Routeco Concierge is a custom floating service and quote assistant. A silver metallic launcher features an original robot face with an antenna, a dark visor, and eyes that pick up the lime accent on hover or keyboard focus. The same robot appears in the chat header. Its charcoal panel follows both themes, with a four-action welcome, readable conversation history, and a compact message composer. Guided replies use the service catalog and curated company information in `src/chatAssistant.ts`. Visitors can ask about services, office hours, trade regions, or contact options, request the shipment-update page, and collect a service, origin, destination, and cargo description for a quote. Pricing, live tracking, specialist cargo requirements, and confirmed transit times are referred to the team. The assistant is clearly labeled automated.

On the first full page load, a custom silver robot walks from left to right with a side-facing head, articulated hips and knees, heel-to-toe steps, and opposing arm swings. The supporting sole stays planted at the visible viewport’s bottom edge throughout the gait, independently of the floating button or privacy-banner position. While the robot walks, the privacy banner sits above its path. Only after reaching the right side does the robot rise toward the button, turn toward the visitor, fold its limbs away, and transform into the existing round chat button. The [walking reference](https://iconscout.com/lottie-animation/robot-walking-animation_12175957) supplies the design direction; the character and SVG/CSS animation are original local code. The sequence starts after the initial loader, pauses in hidden tabs, and does not replay during internal navigation or theme changes. Reduced-motion preferences show the round button immediately, and keyboard focus lets visitors skip directly to chat. `npm run test:chat-entrance` checks supporting-sole contact on desktop and mobile, stable ground position after banner dismissal, joint motion, the final lift and transformation, normal chat operation, navigation continuity, hidden-tab suspension, reduced motion, and keyboard access.

After the robot docks, the desktop “Ask Routeco” label appears once, then fades after about five seconds, leaving only the robot icon. Opening chat dismisses it immediately. Navigation, theme changes, hover, and closing chat do not replay the label. This introduction uses component memory and adds no browser-storage records; a full page reload starts a fresh introduction.

Prepared shipment details transfer into the existing quote form through validated browser history state, keeping them out of URL parameters; the visitor adds their contact information and reviews the email enquiry. Email actions only open a draft. Chat messages remain in component memory for the current tab, survive ordinary in-site navigation, and reset on reload or “Start new conversation.” No chat API, additional browser-storage records, credentials, or remote transcript requests are used. The assistant also works after optional theme storage is rejected. Its launcher moves above the privacy banner when their positions overlap. The chat is nonmodal on desktop and a native modal on mobile, with focus containment, Escape/close restoration, mobile keyboard accommodation, safe text rendering, and reduced-motion support. The launcher and conversation modules load separately. `npm run test:chat` verifies service guidance, quote collection and form handoff, current-page greetings, contact and tracking links, privacy behavior, keyboard/IME input, themes, and responsive layouts.
