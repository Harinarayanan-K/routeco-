import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("artifacts", { recursive: true });
const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({
  channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const card = page.getByRole("link", {
    name: "Explore Air freight",
    exact: true,
  });
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(800);
  assert.equal(await card.locator("img").evaluate(el => getComputedStyle(el).filter), "grayscale(1)",
    "Service photography should start fully black and white");
  assert.equal(
    await card
      .locator(".service-tag")
      .evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  await card.hover();
  await page.waitForTimeout(850);
  assert.equal(
    await card
      .locator(".service-tag")
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  const hovered = await card.locator("img").evaluate((el) => {
    const style = getComputedStyle(el);
    return { filter: style.filter, scale: new DOMMatrix(style.transform).a };
  });
  assert.equal(hovered.filter, "grayscale(0)");
  assert.ok(hovered.scale > 1 && hovered.scale <= 1.04);
  await page.screenshot({ path: "artifacts/editorial-services-hover.png" });
  await page.mouse.move(0, 0);
  await card.focus();
  await page.waitForTimeout(800);
  assert.equal(await card.locator("img").evaluate(el => getComputedStyle(el).filter), "grayscale(0)",
    "Keyboard focus should reveal the photograph’s original color");
  assert.equal(
    await card
      .locator(".service-tag")
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
    "Keyboard focus should reveal the same caption as hover",
  );
  await card.evaluate((el) => el.blur());
  await page.waitForTimeout(850);
  assert.equal(await card.locator("img").evaluate(el => getComputedStyle(el).filter), "grayscale(1)",
    "The photograph should return to black and white after interaction");

  assert.equal(
    await page.locator(".shipment-journey, .journey-layout").count(),
    0,
    "The removed shipment journey must not render on the homepage",
  );
  const testimonials = page.locator("#testimonials");
  await testimonials.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);
  assert.ok(
    await page
      .getByRole("heading", { name: "Clients, quoted", exact: true })
      .isVisible(),
  );
  const cards = testimonials.locator(".testimonial-card");
  assert.equal(await cards.count(), 3);
  const desktopBounds = await cards.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().toJSON()),
  );
  assert.ok(
    desktopBounds.every(
      (bounds) => Math.abs(bounds.y - desktopBounds[0].y) < 1,
    ),
    "Desktop testimonials should share one row",
  );
  assert.ok(Math.abs(desktopBounds[0].width - 410.67) < 1);
  assert.ok(Math.abs(desktopBounds[1].x - desktopBounds[0].right - 24) < 1);
  assert.equal(
    await testimonials
      .locator(".testimonial-avatar")
      .first()
      .evaluate((el) => el.getBoundingClientRect().width),
    44,
  );
  if ((await testimonials.getAttribute("data-content")) === "placeholder") {
    assert.match(
      await testimonials.textContent(),
      /Awaiting approved client testimonials/,
    );
    assert.equal(
      await testimonials.getByLabel(/Client testimonial placeholder/).count(),
      3,
    );
  }
  if ((await testimonials.getAttribute("data-content")) === "demo") {
    assert.match(await testimonials.textContent(), /Demo feedback — fictional clients and portraits/);
    const portraits = testimonials.locator(".testimonial-avatar img");
    assert.equal(await portraits.count(), 3, "Each demo card should have a portrait");
    for (const portrait of await portraits.all()) {
      await portrait.evaluate(image => image.decode());
      assert.equal(await portrait.evaluate(image => getComputedStyle(image).filter), "grayscale(1)",
        "Demo portraits should remain black and white");
    }
    assert.equal(await testimonials.getByLabel(/Demo feedback from/).count(), 3);
  }
  await page.screenshot({ path: "artifacts/clients-quoted-desktop.png" });
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  assert.equal(
    await mobile.locator(".shipment-journey, .journey-layout").count(),
    0,
  );
  const mobileSection = mobile.locator("#testimonials");
  await mobileSection.scrollIntoViewIfNeeded();
  await mobile.waitForTimeout(1400);
  const mobileCards = mobileSection.locator(".testimonial-card");
  const mobileBounds = await mobileCards.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().toJSON()),
  );
  assert.equal(mobileBounds[0].width, 350);
  assert.ok(mobileBounds[1].y >= mobileBounds[0].bottom + 23);
  assert.equal(
    await mobile.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
    true,
  );
  assert.equal(
    await mobile
      .locator(".service-tag")
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
    "Touch visitors should see service captions without hover",
  );
  assert.equal(
    await mobileSection.locator(".reveal-character").count(),
    0,
    "Reduced motion should show the testimonial heading as static text",
  );
  await mobile.screenshot({ path: "artifacts/clients-quoted-mobile.png" });
  assert.deepEqual(errors, []);
  console.log(
    "PASS: service hover and keyboard captions, subtle zoom, removed shipment journey, reference-sized testimonial grid and avatars, honest content status, mobile stacking, and reduced motion.",
  );
} finally {
  await browser.close();
}
