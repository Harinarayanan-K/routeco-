import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { acceptPrivacy } from "./privacy-test-helpers.mjs";
const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({
  channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome",
  headless: true,
});
await mkdir("artifacts", { recursive: true });
const errors = [];
function watch(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().startsWith(baseURL))
      errors.push(`${response.status()} ${response.url()}`);
  });
}
async function open(page, path, selector) {
  await page.goto(`${baseURL}${path}`, { waitUntil: "networkidle" });
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  await acceptPrivacy(page);
  if (selector) await page.locator(selector).waitFor();
}
async function settled(page, selector) {
  await page.locator(selector).waitFor();
  await page.waitForFunction(
    () =>
      Number(getComputedStyle(document.querySelector(".page-frame")).opacity) >
      0.99,
  );
}
const header = (page) => page.locator(".header");
const noOverflow = (page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  watch(page);
  await open(page, "/", ".hero-video");
  await page.waitForFunction(() => {
    const video = document.querySelector(".hero-video");
    return video && !video.paused && video.currentTime > 0.1;
  });
  assert.equal(await page.locator(".hero-poster").count(), 0);
  assert.equal(await page.locator("h1").count(), 1);
  await page.screenshot({ path: "artifacts/desktop-hero.png" });
  await page.mouse.wheel(0, 600);
  await header(page)
    .getByRole("link", { name: "Services", exact: true })
    .click();
  await settled(page, ".service-chapters");
  await page.waitForTimeout(500);
  assert.ok(
    await page.evaluate(() => window.scrollY < 2),
    "Navigation should stop the previous page’s scroll momentum",
  );
  assert.equal(new URL(page.url()).pathname, "/services");
  assert.equal(await page.locator(".service-chapter").count(), 6);
  assert.equal(
    await page.locator(".desktop-nav a[aria-current=page]").textContent(),
    "Services",
  );
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    "main",
    "Page navigation should place keyboard focus in the new content",
  );
  await page
    .getByRole("link", { name: "Explore Air freight", exact: true })
    .click();
  await settled(page, ".service-detail-layout");
  assert.equal(new URL(page.url()).pathname, "/services/air-freight");
  assert.match(
    await page.locator(".service-feature-list").textContent(),
    /Airline booking and coordination/,
  );
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  assert.ok(
    await page.locator(".service-detail-layout").isVisible(),
    "Detail pages must survive a direct refresh",
  );
  await page
    .getByRole("link", { name: "Discuss your shipment", exact: true })
    .click();
  await settled(page, ".booking-page-grid");
  const quote = page.getByRole("form", { name: "Request a freight quote" });
  assert.equal(
    await quote.getByLabel("Service", { exact: true }).inputValue(),
    "Air freight",
  );
  await quote.getByLabel("Your name").fill("Website Test");
  await quote.getByLabel("Email address").fill("review@example.com");
  await quote.getByLabel("Moving from").fill("Dubai, UAE");
  await quote.getByLabel("Moving to").fill("Prague, Czech Republic");
  await quote
    .getByLabel("Cargo details")
    .fill("Two pallets, 300kg. Preferred departure next week.");
  await quote.getByRole("button", { name: "Prepare my enquiry" }).click();
  let mailto = await page
    .getByRole("link", { name: "Open email to send" })
    .getAttribute("href");
  assert.ok(mailto.startsWith("mailto:info@routeco.ae?"));
  assert.ok(decodeURIComponent(mailto).includes("Prague, Czech Republic"));
  assert.ok(decodeURIComponent(mailto).includes("Service: Air freight"));
  assert.match(
    await page.locator(".quote-prepared").textContent(),
    /Nothing has been sent yet/,
  );
  await page.getByRole("button", { name: "Edit shipment details" }).click();
  assert.equal(
    await quote.getByLabel("Moving to").inputValue(),
    "Prague, Czech Republic",
  );
  await header(page)
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  await settled(page, ".contact-page-grid");
  const contact = page.getByRole("form", { name: "Quick message" });
  await contact.getByLabel("Your name").fill("Contact Test");
  await contact.getByLabel("Email address").fill("contact@example.com");
  await contact
    .getByLabel("Message", { exact: true })
    .fill("Please help plan a shipment to Oman.");
  await contact.getByRole("button", { name: "Prepare message" }).click();
  mailto = await page
    .getByRole("link", { name: "Open email to send" })
    .getAttribute("href");
  assert.ok(decodeURIComponent(mailto).includes("shipment to Oman"));
  await page.getByRole("button", { name: "Edit message", exact: true }).click();
  assert.equal(
    await contact.getByLabel("Your name").inputValue(),
    "Contact Test",
  );
  await page.screenshot({ path: "artifacts/contact-page-desktop.png" });
  await page.goBack();
  await settled(page, ".booking-page-grid");
  await page.goForward();
  await settled(page, ".contact-page-grid");
  assert.equal(
    await page.locator("#initial-loader").count(),
    0,
    "Internal navigation must not restart the loading screen",
  );
  assert.equal(
    await page
      .locator(".playback-control, .ambient-control, .delivery-motion-control")
      .count(),
    0,
  );
  const canvas = page.locator(".silk-background canvas");
  const movingTime = Number(await canvas.getAttribute("data-time"));
  await page.waitForTimeout(200);
  assert.ok(Number(await canvas.getAttribute("data-time")) > movingTime);
  await header(page)
    .getByRole("link", { name: "Services", exact: true })
    .click();
  await settled(page, ".service-chapters");
  assert.equal(
    await canvas.getAttribute("data-motion"),
    "running",
    "The background should animate automatically across navigation",
  );
  await page
    .locator(".footer-links")
    .getByRole("link", { name: "Freight in focus", exact: true })
    .click();
  await settled(page, ".gallery-page");
  await page
    .getByRole("button", {
      name: "View Where possibility connects.",
      exact: true,
    })
    .click();
  const dialog = page.getByRole("dialog", { name: "Routeco image gallery" });
  assert.ok(await dialog.isVisible());
  assert.equal(
    await dialog.locator(".editorial-gallery-thumbnails button").count(),
    8,
  );
  await dialog.getByRole("button", { name: "Next image" }).click();
  await page.waitForTimeout(500);
  assert.ok(
    (
      await dialog.locator(".editorial-gallery-stage img").getAttribute("src")
    ).endsWith("/air-branded-v4.jpg"),
  );
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(500);
  assert.ok(
    (
      await dialog.locator(".editorial-gallery-stage img").getAttribute("src")
    ).endsWith("/sea-branded-v4.jpg"),
  );
  await page.keyboard.press("Escape");
  assert.equal(await dialog.count(), 0);
  assert.equal(
    await page
      .getByRole("button", {
        name: "View Where possibility connects.",
        exact: true,
      })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await header(page)
    .getByRole("link", { name: "Global network", exact: true })
    .click();
  await settled(page, "#network");
  await page.getByRole("tab", { name: "Europe", exact: true }).click();
  await page.waitForFunction(() =>
    document
      .querySelector('[role="tabpanel"]')
      ?.textContent.includes("European gateways"),
  );
  assert.match(
    await page.getByRole("tabpanel").textContent(),
    /European gateways/,
  );
  await page.keyboard.press("ArrowRight");
  assert.equal(
    await page
      .getByRole("tab", { name: "GCC", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
  await header(page)
    .getByRole("link", { name: "Track shipment", exact: true })
    .click();
  await settled(page, "#track");
  await page.getByRole("button", { name: "Get update", exact: true }).click();
  assert.match(
    await page.getByRole("alert").textContent(),
    /booking confirmation/,
  );
  await page.getByLabel("Your shipment reference").fill("RCO-2026-001");
  await page.getByRole("button", { name: "Get update", exact: true }).click();
  assert.match(await page.getByRole("status").textContent(), /RCO-2026-001/);
  assert.ok(
    (
      await page
        .getByRole("link", { name: "Request a shipment update" })
        .getAttribute("href")
    ).includes("RCO-2026-001"),
  );
  await header(page)
    .getByRole("link", { name: "Routeco home", exact: true })
    .click();
  await settled(page, ".hero");
  await page.locator("summary").first().click();
  assert.equal(await page.locator("details").first().getAttribute("open"), "");
  await page.locator("summary").first().click();
  assert.equal(await page.locator(".service-row").count(), 6);
  await page.locator(".stats-band").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  assert.deepEqual(await page.locator(".stat-number").allTextContents(), [
    "06",
    "04",
    "03",
    "01",
  ]);
  assert.ok(await noOverflow(page));
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  watch(mobile);
  await open(mobile, "/", ".hero-video");
  assert.equal(await mobile.locator(".hero img").count(), 0);
  await mobile.getByRole("button", { name: "Open menu", exact: true }).click();
  const menu = mobile.getByRole("navigation", { name: "Mobile navigation" });
  await menu.waitFor();
  await mobile.keyboard.press("Escape");
  await menu.waitFor({ state: "hidden" });
  assert.equal(
    await mobile
      .getByRole("button", { name: "Open menu", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await mobile.getByRole("button", { name: "Open menu", exact: true }).click();
  await menu.getByRole("link", { name: "Services", exact: true }).click();
  await settled(mobile, ".service-chapters");
  await menu.waitFor({ state: "hidden" });
  assert.equal(await mobile.evaluate(() => document.body.style.overflow), "");
  await mobile
    .getByRole("link", { name: "Explore Sea freight", exact: true })
    .click();
  await settled(mobile, ".service-detail-layout");
  await mobile
    .getByRole("link", { name: "Discuss your shipment", exact: true })
    .click();
  await settled(mobile, ".booking-page-grid");
  assert.equal(
    await mobile
      .getByRole("form", { name: "Request a freight quote" })
      .getByLabel("Service", { exact: true })
      .inputValue(),
    "Sea freight",
  );
  await mobile.screenshot({ path: "artifacts/booking-page-mobile.png" });
  const paths = [
    "/",
    "/services",
    "/services/customs-clearance",
    "/contact",
    "/booking",
    "/about",
    "/gallery",
    "/network",
    "/tracking",
    "/unknown-route",
  ];
  for (const path of paths) {
    await open(mobile, path);
    assert.equal(
      await mobile
        .getByRole("button", {
          name: /pause|play.*(?:motion|animation)|reduced motion/i,
        })
        .count(),
      0,
      `Animation buttons must be absent on ${path}`,
    );
    for (const width of [320, 390, 768, 1024, 1440]) {
      await mobile.setViewportSize({ width, height: 900 });
      await mobile.waitForTimeout(80);
      assert.ok(
        await noOverflow(mobile),
        `Horizontal overflow at ${path}, ${width}px`,
      );
    }
    assert.equal(
      await mobile.locator("h1").count(),
      1,
      `${path} should have one page title`,
    );
    const missing = await mobile
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .filter(
            (link) =>
              !document.getElementById(link.getAttribute("href").slice(1)),
          )
          .map((link) => link.href),
      );
    assert.deepEqual(missing, [], `Broken section links on ${path}`);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: separate pages and direct refresh, service-to-prefilled-quote flow, quote/contact review and editing, browser history, keyboard focus, gallery, automatic animation without pause/play buttons, regional tabs, shipment updates, FAQ/counters, mobile menu, reduced motion, and every page at five viewport widths.",
  );
} finally {
  await browser.close();
}
