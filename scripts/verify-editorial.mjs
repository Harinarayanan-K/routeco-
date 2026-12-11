import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("artifacts", { recursive: true });
const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const card = page.getByRole("button", { name: "Explore Air freight", exact: true });
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(800);
  assert.equal(await card.locator(".service-tag").evaluate(el => getComputedStyle(el).opacity), "0");
  await card.hover();
  await page.waitForTimeout(850);
  assert.equal(await card.locator(".service-tag").evaluate(el => getComputedStyle(el).opacity), "1");
  const hovered = await card.locator("img").evaluate(el => {
    const style = getComputedStyle(el);
    return { filter: style.filter, scale: new DOMMatrix(style.transform).a };
  });
  assert.equal(hovered.filter, "grayscale(0)");
  assert.ok(hovered.scale > 1 && hovered.scale <= 1.03);
  await page.screenshot({path: "artifacts/editorial-services-hover.png"});
  await page.mouse.move(0, 0);
  await card.focus();
  await page.waitForTimeout(800);
  assert.equal(await card.locator(".service-tag").evaluate(el => getComputedStyle(el).opacity), "1",
    "Keyboard focus should reveal the same caption as hover");
  await card.evaluate(el => el.blur());

  const stages = ["Collection", "Transport", "Customs", "Delivery"];
  const layout = page.locator(".journey-layout");
  const visual = page.locator(".journey-visual");
  let stickyTop;
  for (let index = 0; index < stages.length; index++) {
    await page.locator(`#journey-${index}`).evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(950);
    assert.equal(await layout.getAttribute("data-stage"), stages[index], "Scrolling should select the corresponding shipment stage");
    assert.equal(await page.locator(".journey-navigation [aria-current=step]").textContent(), stages[index]);
    const currentImage = page.locator('.journey-media > img[aria-hidden="false"]');
    assert.equal(await currentImage.evaluate(el => getComputedStyle(el).opacity), "1");
    assert.ok(await currentImage.evaluate(el => el.naturalWidth > 0));
    const top = (await visual.boundingBox()).y;
    if (index === 1) stickyTop = top;
    if (index === 2) assert.ok(Math.abs(top - stickyTop) < 2, "The story image should stay in place as its stages scroll");
    await page.screenshot({path: `artifacts/journey-stage-${index}.png`});
  }
  await page.getByRole("navigation", {name: "Shipment journey stages"}).getByRole("button", {name: "Transport", exact: true}).click();
  await page.waitForTimeout(1600);
  assert.equal(await layout.getAttribute("data-stage"), "Transport", "Stage navigation should move to the matching story");
  const progress = await page.locator(".journey-rail > span").evaluate(el => new DOMMatrix(getComputedStyle(el).transform).d);
  assert.ok(progress > 0.2 && progress < 0.5, "The drawn line should follow progress through the shipment");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  mobile.on("pageerror", error => errors.push(error.message));
  await mobile.goto(baseURL, {waitUntil: "networkidle"});
  assert.equal(await mobile.locator(".journey-visual").isVisible(), false);
  assert.equal(await mobile.locator(".journey-step-photo").count(), 4);
  for (let index = 0; index < stages.length; index++) {
    const photo = mobile.locator(`#journey-${index} .journey-step-photo`);
    await photo.scrollIntoViewIfNeeded();
    assert.ok(await photo.isVisible());
    await photo.evaluate(el => el.decode());
  }
  await mobile.locator("#journey-1").scrollIntoViewIfNeeded();
  await mobile.screenshot({path: "artifacts/journey-mobile.png"});
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(await mobile.locator(".service-tag").first().evaluate(el => getComputedStyle(el).opacity), "1",
    "Touch visitors should see service captions without hover");

  await page.bringToFront();
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.getByRole("navigation", {name: "Shipment journey stages"}).getByRole("button", {name: "Customs", exact: true}).click();
  await page.waitForTimeout(200);
  assert.equal(await layout.getAttribute("data-stage"), "Customs");
  const reducedImage = await page.locator('.journey-media > img[aria-hidden="false"]').evaluate(el => {
    const style = getComputedStyle(el);
    return { opacity: style.opacity, transform: new DOMMatrix(style.transform).a };
  });
  assert.equal(reducedImage.opacity, "1");
  assert.equal(reducedImage.transform, 1);
  assert.deepEqual(errors, []);
  console.log("PASS: service hover and keyboard captions, subtle zoom, four scrolling journey stages, sticky imagery, stage navigation, progress line, mobile imagery, and reduced motion.");
} finally { await browser.close(); }
