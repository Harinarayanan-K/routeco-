import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome", headless: true });
await mkdir("artifacts/chat/entrance", { recursive: true });
const errors = [];
const watch = page => page.on("pageerror", error => errors.push(error.message));
const walking = page => page.locator('.chat-walk-overlay[data-phase="walking"]').waitFor();
const done = page => page.locator('.routeco-chat-dock[data-entrance="done"]').waitFor();
const x = page => page.locator(".chat-walk-traveller").evaluate(el => el.getBoundingClientRect().x);
const groundGap = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
  const viewport = window.visualViewport;
  const floor = Math.min(innerHeight, viewport ? viewport.offsetTop + viewport.height : innerHeight) - 1;
  const sole = Math.max(...Array.from(document.querySelectorAll(".chat-walk-sole"), element => element.getBoundingClientRect().bottom));
  resolve(Math.abs(floor - sole));
})));

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  watch(page);
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await walking(page);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains("is-initial-loading")), false);
  const stage = await page.locator(".chat-walk-stage").elementHandle();
  await page.waitForTimeout(300);
  const start = await x(page);
  const knee = await page.locator(".chat-walk-leg-left .chat-walk-knee").evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(200);
  assert.ok(await x(page) > start + 15, "The robot must cross the viewport from left to right");
  assert.notEqual(await page.locator(".chat-walk-leg-left .chat-walk-knee").evaluate(el => getComputedStyle(el).transform), knee, "Its knees must articulate during the walk");
  const body = await page.locator(".chat-walk-body").boundingBox();
  const banner = await page.locator(".privacy-banner").boundingBox();
  assert.ok(banner.y + banner.height <= body.y, "The privacy banner should leave the bottom walking area clear");
  for (let step = 0; step < 6; step++) {
    assert.ok(await groundGap(page) <= 2, "A supporting sole must stay planted at the screen's bottom edge throughout the gait");
    await page.waitForTimeout(70);
  }

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.locator('.chat-walk-overlay[data-paused="true"]').waitFor();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const frozen = await x(page);
  await page.waitForTimeout(220);
  assert.equal(await x(page), frozen, "The entrance must pause in a hidden tab");
  await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); });
  await page.locator(".privacy-banner").getByRole("button", { name: "Reject optional", exact: true }).click();
  assert.ok(await groundGap(page) <= 2, "Dismissing the banner must not lift or lower the robot's feet");
  await page.locator(".header").getByRole("link", { name: "Services", exact: true }).click();
  await page.waitForURL("**/services");
  assert.ok(await stage.evaluate(el => el === document.querySelector(".chat-walk-stage")), "Navigation must preserve the initial walk rather than restart it");
  await page.screenshot({ path: "artifacts/chat/entrance/side-walk-desktop.png" });
  await page.locator('.chat-walk-overlay[data-phase="morphing"]').waitFor();
  await page.waitForTimeout(140);
  await page.screenshot({ path: "artifacts/chat/entrance/folding-desktop.png" });
  await done(page);
  assert.equal(await page.locator(".chat-walk-overlay").count(), 0);
  await page.waitForTimeout(450);
  await page.screenshot({ path: "artifacts/chat/entrance/round-button-desktop.png" });
  assert.ok(await page.locator(".chat-launcher-label").isVisible());
  await page.getByRole("button", { name: "Open Routeco chat", exact: true }).click();
  const chat = page.getByRole("dialog", { name: "Routeco concierge", exact: true });
  await chat.waitFor();
  await chat.getByRole("button", { name: "Close chat", exact: true }).click();
  await page.getByRole("button", { name: "Black theme", exact: true }).click();
  assert.equal(await page.locator(".chat-walk-overlay").count(), 0);
  assert.equal(await page.locator(".chat-launcher-label").count(), 0);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ["routeco-consent-v1"], "No storage is needed to remember the introduction during navigation");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  watch(mobile);
  await mobile.goto(baseURL, { waitUntil: "domcontentloaded" });
  await walking(mobile);
  const mobileBody = await mobile.locator(".chat-walk-body").boundingBox();
  const mobileBanner = await mobile.locator(".privacy-banner").boundingBox();
  assert.ok(mobileBody.y >= 0 && mobileBanner.y + mobileBanner.height <= mobileBody.y);
  for (let step = 0; step < 6; step++) {
    assert.ok(await groundGap(mobile) <= 2, "Mobile soles should meet the bottom edge too");
    await mobile.waitForTimeout(60);
  }
  await done(mobile);
  const launcher = mobile.getByRole("button", { name: "Open Routeco chat", exact: true });
  const circle = await mobile.locator(".chat-launcher-orb").boundingBox();
  assert.ok(circle.width <= 64 && circle.height <= 64 && Math.abs(circle.width - circle.height) < 1);
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await launcher.tap();
  await mobile.getByRole("dialog", { name: "Routeco concierge", exact: true }).waitFor();
  await mobile.getByRole("dialog", { name: "Routeco concierge", exact: true }).getByRole("button", { name: "Close chat", exact: true }).tap();

  const reduced = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: "reduce" });
  watch(reduced);
  await reduced.goto(baseURL, { waitUntil: "networkidle" });
  await done(reduced);
  assert.equal(await reduced.locator(".chat-walk-overlay").count(), 0, "Reduced motion skips directly to the round button");
  await reduced.getByRole("button", { name: "Open Routeco chat", exact: true }).click();
  await reduced.getByRole("dialog", { name: "Routeco concierge", exact: true }).waitFor();

  const keyboard = await browser.newPage();
  watch(keyboard);
  await keyboard.goto(baseURL, { waitUntil: "domcontentloaded" });
  await walking(keyboard);
  await keyboard.getByRole("button", { name: "Open Routeco chat", exact: true }).focus();
  await done(keyboard);
  await keyboard.keyboard.press("Enter");
  await keyboard.getByRole("dialog", { name: "Routeco concierge", exact: true }).waitFor();
  assert.equal(await keyboard.locator(".chat-walk-overlay").count(), 0, "Keyboard users can skip the decorative entrance and open chat immediately");
  assert.deepEqual(errors, []);
  console.log("PASS: supporting feet planted at the viewport bottom on desktop/mobile, privacy banner above the walking area, ground position preserved after dismissal, one-time walk and upward docking, chat interaction, hidden-tab pause, reduced motion and keyboard skip.");
} finally {
  await browser.close();
}
