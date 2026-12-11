import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({
  channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome",
  headless: true,
});
const errors = [];
await mkdir("artifacts", { recursive: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().startsWith(baseURL))
      errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1700);
  assert.match(await page.title(), /Routeco/);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(
    await page.locator("video:not(.hero-video), source").count(),
    0,
    "The cinematic hero must be the only video on the page",
  );
  assert.ok(await page.locator(".hero-video").count() <= 1);
  if (await page.locator(".hero-video").count()) {
    await page.waitForFunction(() => {
      const video = document.querySelector(".hero-video");
      return video?.readyState >= 2 && video.videoWidth > 0;
    });
  }
  const legacyPhotos = await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter(
          (img) =>
            !img.src.includes("/images/editorial-v3/") &&
            !/routeco-(mark|wordmark|lockup)\.png/.test(img.src),
        )
        .map((img) => img.src),
    );
  assert.deepEqual(
    legacyPhotos,
    [],
    "All visible photos must use the new editorial collection",
  );
  await page.screenshot({ path: "artifacts/desktop-hero.png" });

  await page.getByRole("button", { name: "Get a quote", exact: true }).click();
  const dialog = page.getByRole("dialog");
  assert.equal(await dialog.isVisible(), true);
  await dialog.getByLabel("Your name").fill("Website Test");
  await dialog.getByLabel("Email address").fill("review@example.com");
  await dialog.getByLabel("Moving from").fill("Dubai, UAE");
  await dialog.getByLabel("Moving to").fill("Prague, Czech Republic");
  await dialog
    .getByLabel("Cargo details")
    .fill("Two pallets, 300kg. Preferred departure next week.");
  await dialog.getByRole("button", { name: "Prepare my enquiry" }).click();
  const mailto = await dialog
    .getByRole("link", { name: "Open email to send" })
    .getAttribute("href");
  assert.ok(mailto.startsWith("mailto:info@routeco.ae?"));
  assert.ok(decodeURIComponent(mailto).includes("Prague, Czech Republic"));
  assert.ok(decodeURIComponent(mailto).includes("review@example.com"));
  assert.ok((await dialog.textContent()).includes("Nothing has been sent yet"));
  await page.keyboard.press("Escape");
  assert.equal(await dialog.count(), 0);
  assert.equal(
    await page
      .getByRole("button", { name: "Get a quote", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );

  await page.getByRole("button", { name: "Explore Air freight" }).click();
  assert.ok(
    (await dialog.textContent()).includes("Airline booking and coordination"),
  );
  await dialog.getByRole("button", { name: "Close dialog" }).click();
  await page
    .getByRole("button", { name: "Customs clearance", exact: true })
    .click();
  assert.ok(
    (await dialog.textContent()).includes("UAE import and export clearance"),
  );
  await page.keyboard.press("Escape");

  await page
    .getByRole("button", { name: "Explore our world", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("dialog", { name: "Routeco image gallery" })
      .isVisible(),
    true,
  );
  assert.equal(
    await dialog.locator(".editorial-gallery-thumbnails button").count(),
    8,
  );
  await dialog.getByRole("button", { name: "Next image" }).click();
  await page.waitForTimeout(600);
  assert.ok(
    (
      await dialog.locator(".editorial-gallery-stage img").getAttribute("src")
    ).endsWith("/air-branded-v4.jpg"),
  );
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(600);
  assert.ok(
    (
      await dialog.locator(".editorial-gallery-stage img").getAttribute("src")
    ).endsWith("/sea-branded-v4.jpg"),
  );
  await dialog
    .getByRole("button", { name: "View A place for everything.", exact: true })
    .click();
  await page.waitForTimeout(600);
  assert.ok(
    (
      await dialog.locator(".editorial-gallery-stage img").getAttribute("src")
    ).endsWith("/warehouse.jpg"),
  );
  await page.screenshot({ path: "artifacts/editorial-gallery.png" });
  await page.keyboard.press("Escape");
  assert.equal(await dialog.count(), 0);

  await page.getByRole("tab", { name: "Europe", exact: true }).click();
  await page.waitForTimeout(700);
  assert.ok(
    (await page.getByRole("tabpanel").textContent()).includes(
      "European gateways",
    ),
  );
  await page.keyboard.press("ArrowRight");
  assert.equal(
    await page
      .getByRole("tab", { name: "GCC", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
  await page.getByRole("tab", { name: "Asia", exact: true }).click();

  await page.getByRole("button", { name: "Get update", exact: true }).click();
  assert.ok(
    (await page.getByRole("alert").textContent()).includes(
      "booking confirmation",
    ),
  );
  await page.getByLabel("Your shipment reference").fill("RCO-2026-001");
  await page.getByRole("button", { name: "Get update", exact: true }).click();
  assert.ok(
    (await page.getByRole("status").textContent()).includes("RCO-2026-001"),
  );
  assert.ok(
    (
      await page
        .getByRole("link", { name: "Request a shipment update" })
        .getAttribute("href")
    ).includes("RCO-2026-001"),
  );

  await page.locator("summary").first().click();
  assert.equal(await page.locator("details").first().getAttribute("open"), "");
  await page.locator("summary").first().click();
  const missingAnchors = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href"))
        .filter((href) => !document.getElementById(href.slice(1))),
    );
  assert.deepEqual(missingAnchors, []);
  const brokenImages = await page
    .locator("img")
    .evaluateAll((imgs) =>
      imgs
        .filter((img) => img.complete && !img.naturalWidth)
        .map((img) => img.src),
    );
  assert.deepEqual(brokenImages, []);
  for (
    let y = 0;
    y < (await page.evaluate(() => document.body.scrollHeight));
    y += 700
  ) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      y,
    );
    await page.waitForTimeout(140);
  }
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: "artifacts/desktop-full.png", fullPage: true });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
    "Desktop horizontal overflow",
  );

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.evaluate(() => document.fonts.ready);
  await mobile.waitForTimeout(1200);
  assert.equal(
    await mobile.locator(".hero-video").count(),
    0,
    "Reduced motion must disable autoplay",
  );
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
    "Mobile horizontal overflow",
  );
  await mobile.screenshot({ path: "artifacts/mobile-hero.png" });
  await mobile.getByRole("button", { name: "Open menu" }).click();
  await mobile
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Services", exact: true })
    .click();
  await mobile
    .getByRole("navigation", { name: "Mobile navigation" })
    .waitFor({ state: "hidden" });
  await mobile.getByRole("button", { name: "Explore Sea freight" }).click();
  assert.equal(await mobile.getByRole("dialog").isVisible(), true);
  assert.equal(
    await mobile
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 2),
    true,
    "Dialog horizontal overflow",
  );
  await mobile.getByRole("button", { name: "Close dialog" }).click();
  await mobile
    .getByRole("button", { name: "Get a quote", exact: true })
    .click();
  assert.equal(
    await mobile
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 2),
    true,
  );
  await mobile.getByRole("button", { name: "Close dialog" }).click();
  for (const width of [320, 375, 768, 1024, 1920]) {
    await mobile.setViewportSize({ width, height: 900 });
    assert.equal(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      true,
      `Horizontal overflow at ${width}px`,
    );
  }
  await mobile.setViewportSize({ width: 390, height: 844 });
  for (
    let y = 0;
    y < (await mobile.evaluate(() => document.body.scrollHeight));
    y += 650
  ) {
    await mobile.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      y,
    );
    await mobile.waitForTimeout(100);
  }
  await mobile.waitForTimeout(800);
  await mobile.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobile.screenshot({
    path: "artifacts/mobile-full.png",
    fullPage: true,
  });
  assert.deepEqual(errors, [], "Browser errors or failed local requests");
  console.log(
    "PASS: desktop/mobile layouts, assets, quote preparation, service dialogs, focus restoration, regional tabs, tracking validation, FAQs, navigation, and reduced motion.",
  );
  console.log("Screenshots saved to artifacts/.");
} finally {
  await browser.close();
}
