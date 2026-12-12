import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { PNG } from "pngjs";
import { acceptPrivacy } from "./privacy-test-helpers.mjs";
const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({
  channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome",
  headless: true,
});
const errors = [];
const watch = (page) =>
  page.on("pageerror", (error) => errors.push(error.message));
await mkdir("artifacts", { recursive: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  watch(page);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  await acceptPrivacy(page);
  const toggle = page.getByRole("button", { name: "Black theme", exact: true });
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");
  assert.equal(await toggle.locator(".lucide-moon").count(), 1);
  await toggle.click();
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "black",
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("routeco-theme")),
    "black",
  );
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.equal(await toggle.locator(".lucide-sun").count(), 1);
  assert.equal(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
    "rgb(6, 6, 7)",
  );
  assert.equal(
    await page.locator('meta[name="theme-color"]').getAttribute("content"),
    "#060607",
  );
  await page.route("**/videos/hero-truck.mp4", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.theme),
    "black",
    "Saved black theme must apply before the app loads",
  );
  assert.equal(
    await page
      .locator("#initial-loader")
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(6, 6, 7)",
    "The loading screen must not flash gray on a black-theme revisit",
  );
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  await page.unroute("**/videos/hero-truck.mp4");
  await page.waitForFunction(() => {
    const video = document.querySelector(".hero-video");
    return video && !video.paused && video.currentTime > 0.1;
  });
  await page
    .locator(".header")
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  await page.locator(".contact-page-grid").waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.theme),
    "black",
  );
  const form = page.getByRole("form", { name: "Quick message" });
  await form.getByLabel("Your name").fill("Theme preview");
  await form
    .getByLabel("Message", { exact: true })
    .fill("Keep this message while switching themes.");
  assert.equal(
    await form
      .locator("input")
      .first()
      .evaluate((e) => getComputedStyle(e).backgroundColor),
    "rgb(18, 18, 20)",
  );
  await page.screenshot({ path: "artifacts/theme-black-contact.png" });
  await toggle.focus();
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "gray",
  );
  assert.equal(
    await form.getByLabel("Your name").inputValue(),
    "Theme preview",
  );
  assert.equal(
    await form.getByLabel("Message", { exact: true }).inputValue(),
    "Keep this message while switching themes.",
  );
  await page.screenshot({ path: "artifacts/theme-gray-contact.png" });
  const second = await context.newPage();
  watch(second);
  await second.goto(`${baseURL}/booking`, { waitUntil: "networkidle" });
  assert.equal(
    await second.evaluate(() => document.documentElement.dataset.theme),
    "gray",
  );
  await toggle.click();
  await second.waitForFunction(
    () => document.documentElement.dataset.theme === "black",
  );
  assert.equal(
    await second
      .getByRole("button", { name: "Black theme", exact: true })
      .getAttribute("aria-pressed"),
    "true",
    "Theme preference should synchronize between tabs",
  );
  await second.close();
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForTimeout(500);
    const bounds = await page.locator(".header-actions").boundingBox();
    const brand = await page.locator(".header .brand").boundingBox();
    assert.ok(
      bounds.x >= 0 && bounds.x + bounds.width <= width + 1,
      `Header actions should fit at ${width}px`,
    );
    assert.ok(
      brand.x + brand.width <= bounds.x - 3,
      `Logo and controls must not overlap at ${width}px`,
    );
    assert.equal(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await menu.waitFor();
  assert.match(
    await menu.evaluate((e) => getComputedStyle(e).backgroundColor),
    /^rgba?\(8, 8, 9/,
  );
  await menu.getByRole("link", { name: "Services", exact: true }).click();
  await page.locator(".service-chapters").waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.theme),
    "black",
  );
  await page.screenshot({ path: "artifacts/theme-black-mobile.png" });
  const background = await context.newPage();
  await background.setViewportSize({ width: 640, height: 360 });
  watch(background);
  await background.emulateMedia({ reducedMotion: "reduce" });
  await background.goto(`${baseURL}/contact`, { waitUntil: "networkidle" });
  await background.locator("#initial-loader").waitFor({ state: "detached" });
  await background.addStyleTag({
    content:
      "body * { visibility: hidden !important } .silk-background, .silk-background canvas { visibility: visible !important }",
  });
  const frame = PNG.sync.read(
    await background.screenshot({
      path: "artifacts/theme-black-background.png",
    }),
  );
  let total = 0,
    max = 0;
  for (let offset = 0; offset < frame.data.length; offset += 4) {
    total += frame.data[offset];
    max = Math.max(max, frame.data[offset]);
  }
  const mean = total / (frame.width * frame.height);
  assert.ok(
    mean < 24 && max < 45,
    `The black theme must retain a black canvas rather than a gray veil: ${mean.toFixed(1)}, max ${max}`,
  );
  await background.close();
  const privateContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  await privateContext.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Storage blocked", "SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage blocked", "SecurityError");
    };
  });
  const privatePage = await privateContext.newPage();
  watch(privatePage);
  await privatePage.goto(`${baseURL}/contact`, { waitUntil: "networkidle" });
  await privatePage
    .getByRole("button", { name: "Black theme", exact: true })
    .click();
  await privatePage.waitForFunction(
    () => document.documentElement.dataset.theme === "black",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: moon/sun toggle, true black surfaces, persisted preference and black initial loader, keyboard operation, intact form drafts, cross-tab synchronization, eight responsive header widths, mobile navigation, restrained black animated background, and storage-disabled fallback.",
  );
} finally {
  await browser.close();
}
