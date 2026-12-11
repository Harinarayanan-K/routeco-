import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("artifacts", {recursive: true});
const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome", headless: true});
try {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/images/editorial-v3/hero-film-v5.jpg", async route => {
    await new Promise(resolve => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto(baseURL, {waitUntil: "domcontentloaded"});
  const loader = page.getByRole("status", {name: "Loading Routeco"});
  assert.ok(await loader.isVisible());
  await page.locator(".initial-loader-icon img").evaluate(el => el.decode());
  const ring = page.locator(".initial-loader-orbit");
  const firstRotation = await ring.evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(100);
  assert.notEqual(await ring.evaluate(el => getComputedStyle(el).transform), firstRotation,
    "The loading ring should rotate before the site opens");
  await page.screenshot({path: "artifacts/routeco-initial-loader.png"});
  await page.locator("#initial-loader").waitFor({state: "detached", timeout: 5000});
  assert.ok(await page.locator("h1").isVisible());
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains("is-initial-loading")), false);
  await page.getByRole("button", {name: "Get a quote", exact: true}).click();
  assert.ok(await page.getByRole("dialog").isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#initial-loader").count(), 0, "The loader should stay dismissed while browsing");

  const reduced = await browser.newPage({viewport: {width: 390, height: 844}, reducedMotion: "reduce"});
  await reduced.route("**/images/editorial-v3/hero-film-v5.jpg", async route => {
    await new Promise(resolve => setTimeout(resolve, 700));
    await route.continue();
  });
  await reduced.goto(baseURL, {waitUntil: "domcontentloaded"});
  assert.equal(await reduced.locator(".initial-loader-orbit").evaluate(el => getComputedStyle(el).animationName), "none");
  await reduced.screenshot({path: "artifacts/routeco-initial-loader-mobile.png"});
  await reduced.locator("#initial-loader").waitFor({state: "detached", timeout: 5000});
  assert.equal(await reduced.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

  const slow = await browser.newPage({viewport: {width: 1440, height: 900}});
  let release;
  const heldHero = new Promise(resolve => { release = resolve; });
  await slow.route("**/images/editorial-v3/hero-film-v5.jpg", async route => {
    await heldHero;
    await route.continue();
  });
  await slow.goto(baseURL, {waitUntil: "domcontentloaded"});
  await slow.locator("#initial-loader").waitFor({state: "detached", timeout: 4500});
  assert.equal(await slow.locator(".hero-poster").evaluate(el => el.naturalWidth), 0,
    "The deadline should open the site even while the hero request is stalled");
  await slow.getByRole("button", {name: "Get a quote", exact: true}).click();
  assert.ok(await slow.getByRole("dialog").isVisible());
  release();

  const linked = await browser.newPage({viewport: {width: 1440, height: 900}, reducedMotion: "reduce"});
  await linked.goto(`${baseURL}/#network`, {waitUntil: "networkidle"});
  await linked.locator("#initial-loader").waitFor({state: "detached"});
  const networkTop = await linked.locator("#network").evaluate(el => el.getBoundingClientRect().top);
  assert.ok(networkTop >= 0 && networkTop < 160, "Direct section links should still open the intended section");
  assert.deepEqual(errors, []);
  console.log("PASS: visible animated brand loader, clean dismissal, usable page, mobile/reduced motion, bounded slow-asset fallback, and direct section links.");
} finally { await browser.close(); }
