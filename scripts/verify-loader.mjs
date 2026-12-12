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
  function watch(page) {
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.url().includes("/images/editorial-v3/hero-film-v5.jpg"))
        imageRequests.push(request.url());
    });
  }
  async function videoOnly(page) {
    assert.equal(await page.locator(".hero-video").count(), 1);
    assert.equal(await page.locator(".hero img").count(), 0);
    assert.equal(await page.locator(".hero-video").getAttribute("poster"), null);
  }
  async function playing(page) {
    await page.waitForFunction(() => {
      const video = document.querySelector(".hero-video");
      return video?.readyState >= 2 && !video.paused && video.currentTime > 0;
    });
  }
  watch(page);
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
  const originalVideo = await page.locator(".hero-video").elementHandle();
  for (let change = 0; change < 3; change++) {
    const time = await originalVideo.evaluate(video => video.currentTime);
    await page.getByRole("button", { name: "Black theme", exact: true }).click();
    assert.ok(await originalVideo.evaluate(video => video === document.querySelector(".hero-video")),
      "Theme switches must preserve the existing video element and its playback position");
    await page.waitForFunction(previous => {
      const video = document.querySelector(".hero-video");
      return video && !video.paused && video.currentTime !== previous;
    }, time);
    await videoOnly(page);
  }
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
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  watch(reduced);
  await reduced.route("**/videos/hero-truck.mp4", async route => {
    await new Promise(resolve => setTimeout(resolve, 700));
    await route.continue();
  });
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
  await videoOnly(reduced);
  await playing(reduced);
  await reduced.getByRole("button", { name: "Black theme", exact: true }).tap();
  await videoOnly(reduced);
  await playing(reduced);
  await reduced.emulateMedia({ reducedMotion: "no-preference" });
  await reduced.emulateMedia({ reducedMotion: "reduce" });
  await videoOnly(reduced);
  await playing(reduced);
  assert.equal(
    await reduced.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );

  const slow = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  watch(slow);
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
  watch(failed);
  await failed.route("**/videos/hero-truck.mp4", (route) => route.abort());
  await failed.goto(baseURL, { waitUntil: "domcontentloaded" });
  await failed
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  await videoOnly(failed);
  await failed.getByRole("button", { name: "Black theme", exact: true }).click();
  await videoOnly(failed);

  const blocked = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  watch(blocked);
  await blocked.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    window.allowHeroPlayback = false;
    HTMLMediaElement.prototype.play = function () {
      return window.allowHeroPlayback
        ? play.call(this)
        : Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
    };
    document.addEventListener("play", event => {
      if (!window.allowHeroPlayback && event.target instanceof HTMLVideoElement)
        event.target.pause();
    }, true);
  });
  await blocked.goto(baseURL, { waitUntil: "domcontentloaded" });
  await blocked
    .locator("#initial-loader")
    .waitFor({ state: "detached", timeout: 5000 });
  await videoOnly(blocked);
  await blocked.evaluate(() => { window.allowHeroPlayback = true; });
  await blocked.getByRole("button", { name: "Black theme", exact: true }).click();
  await playing(blocked);
  await videoOnly(blocked);

  const saving = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(saving);
  await saving.addInitScript(() => {
    const network = Object.assign(new EventTarget(), { saveData: true });
    Object.defineProperty(navigator, "connection", { value: network });
  });
  await saving.goto(baseURL, { waitUntil: "networkidle" });
  await videoOnly(saving);
  await playing(saving);
  await saving.locator("#testimonials").scrollIntoViewIfNeeded();
  await saving.waitForFunction(() => document.querySelector(".hero-video")?.paused);
  await saving.locator("#home").scrollIntoViewIfNeeded();
  await playing(saving);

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
  assert.deepEqual(imageRequests, [], "No hero still image should load in any playback or preference state");
  console.log(
    "PASS: video-only hero, continuous theme switching, mobile/reduced-motion/data-saving playback, autoplay recovery after interaction, offscreen pause/resume, bounded startup and no image requests even on failure.",
  );
} finally {
  await browser.close();
}
