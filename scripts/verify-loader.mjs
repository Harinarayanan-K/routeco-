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
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  const imageRequests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (request.url().includes("/images/editorial-v3/hero-film-v5.jpg"))
      imageRequests.push(request.url());
  });
  await page.route("**/videos/hero-truck.mp4", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  const loader = page.getByRole("status", { name: "Loading Routeco" });
  assert.ok(await loader.isVisible());
  await page.locator(".initial-loader-icon img").evaluate((el) => el.decode());
  const ring = page.locator(".initial-loader-orbit");
  const firstRotation = await ring.evaluate(
    (el) => getComputedStyle(el).transform,
  );
  await page.waitForTimeout(100);
  assert.notEqual(
    await ring.evaluate((el) => getComputedStyle(el).transform),
    firstRotation,
    "The loading ring should rotate before the site opens",
  );
  await page.screenshot({ path: "artifacts/routeco-initial-loader.png" });
  await page
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  await page.waitForFunction(() => {
    const video = document.querySelector(".hero-video");
    return video?.readyState >= 2 && !video.paused && video.currentTime > 0;
  });
  assert.equal(
    await page.locator(".hero-poster").count(),
    0,
    "The video must appear without a still-image flash",
  );
  assert.deepEqual(
    imageRequests,
    [],
    "The still image must not compete with the hero video during startup",
  );
  assert.ok(await page.locator("h1").isVisible());
  assert.equal(
    await page.evaluate(() =>
      document.documentElement.classList.contains("is-initial-loading"),
    ),
    false,
  );
  await page
    .locator(".header")
    .getByRole("link", { name: "Get a quote", exact: true })
    .click();
  await page.getByRole("form", { name: "Request a freight quote" }).waitFor();
  await page.goBack();
  await page.locator(".hero-video").waitFor();
  assert.equal(
    await page.locator("#initial-loader").count(),
    0,
    "The loader should stay dismissed while browsing",
  );

  const reduced = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await reduced.route(
    "**/images/editorial-v3/hero-film-v5.jpg",
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    },
  );
  await reduced.goto(baseURL, { waitUntil: "domcontentloaded" });
  assert.equal(
    await reduced
      .locator(".initial-loader-orbit")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await reduced.screenshot({
    path: "artifacts/routeco-initial-loader-mobile.png",
  });
  await reduced
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  assert.equal(await reduced.locator(".hero-video").count(), 0);
  assert.ok(
    await reduced.locator(".hero-poster").evaluate((el) => el.naturalWidth > 0),
  );
  assert.equal(
    await reduced.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );

  const slow = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  let release;
  const heldHero = new Promise((resolve) => {
    release = resolve;
  });
  await slow.route("**/videos/hero-truck.mp4", async (route) => {
    await heldHero;
    await route.continue();
  });
  await slow.goto(baseURL, { waitUntil: "domcontentloaded" });
  await slow
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 4500 });
  assert.equal(
    await slow.locator(".hero-video").evaluate((el) => el.readyState),
    0,
    "The deadline should open the site even while the video request is stalled",
  );
  assert.equal(
    await slow.locator(".hero-poster").count(),
    0,
    "A slow video must not briefly show an unrelated still image",
  );
  await slow
    .locator(".header")
    .getByRole("link", { name: "Get a quote", exact: true })
    .click();
  await slow.getByRole("form", { name: "Request a freight quote" }).waitFor();
  release();
  await slow.goBack();
  await slow.waitForFunction(
    () => document.querySelector(".hero-video")?.readyState >= 2,
  );

  const failed = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await failed.route("**/videos/hero-truck.mp4", (route) => route.abort());
  await failed.goto(baseURL, { waitUntil: "domcontentloaded" });
  await failed
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  assert.equal(await failed.locator(".hero-video").count(), 0);
  assert.ok(
    await failed.locator(".hero-poster").evaluate((el) => el.naturalWidth > 0),
    "A failed video must load the still-image fallback",
  );

  const blocked = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await blocked.addInitScript(() => {
    HTMLMediaElement.prototype.play = () =>
      Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
  });
  await blocked.goto(baseURL, { waitUntil: "domcontentloaded" });
  await blocked
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  assert.equal(await blocked.locator(".hero-video").count(), 0);
  assert.ok(
    await blocked.locator(".hero-poster").evaluate((el) => el.naturalWidth > 0),
    "Blocked autoplay must load the still-image fallback",
  );

  const linked = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await linked.goto(`${baseURL}/#network`, { waitUntil: "networkidle" });
  await linked.locator("#initial-loader").waitFor({ state: "detached" });
  const networkTop = await linked
    .locator("#network")
    .evaluate((el) => el.getBoundingClientRect().top);
  assert.ok(
    networkTop >= 0 && networkTop < 160,
    "Direct section links should still open the intended section",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: video-first loading without image requests, animated loader, bounded slow-video startup, reduced motion, failed-video and blocked-autoplay fallbacks, usable page, and direct section links.",
  );
} finally {
  await browser.close();
}
