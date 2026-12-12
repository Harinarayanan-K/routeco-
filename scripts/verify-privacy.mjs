import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome", headless: true });
await mkdir("artifacts", { recursive: true });
const errors = [];
const state = page => page.evaluate(() => ({
  choice: localStorage.getItem("routeco-consent-v1"),
  savedTheme: localStorage.getItem("routeco-theme"),
  theme: document.documentElement.dataset.theme,
}));
const watch = page => page.on("pageerror", error => errors.push(error.message));
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  watch(page);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  const banner = page.locator(".privacy-banner");
  await banner.waitFor();
  assert.deepEqual(await state(page), { choice: null, savedTheme: null, theme: "gray" });
  await banner.getByText("What we store", { exact: true }).click();
  assert.ok(await banner.getByText(/We save your acceptance or rejection/).isVisible());
  await page.screenshot({ path: "artifacts/privacy-banner-desktop.png" });

  // Browsing, theme changes and navigation are usable before making a decision.
  await page.getByRole("button", { name: "Black theme", exact: true }).click();
  assert.deepEqual(await state(page), { choice: null, savedTheme: null, theme: "black" });
  await page.locator(".header").getByRole("link", { name: "Contact", exact: true }).click();
  await page.locator(".contact-page-grid").waitFor();
  assert.ok(await banner.isVisible());
  await banner.getByRole("button", { name: "Reject optional", exact: true }).click();
  assert.deepEqual(await state(page), { choice: "rejected", savedTheme: null, theme: "black" });
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await banner.count(), 0, "Rejection is remembered without repeated prompting");
  assert.deepEqual(await state(page), { choice: "rejected", savedTheme: null, theme: "gray" });

  await page.getByRole("button", { name: "Privacy preferences", exact: true }).click();
  assert.ok(await banner.getByRole("button", { name: "Accept", exact: true }).evaluate(el => el === document.activeElement));
  await page.getByRole("button", { name: "Black theme", exact: true }).click();
  await banner.getByRole("button", { name: "Accept", exact: true }).focus();
  await page.keyboard.press("Enter");
  assert.deepEqual(await state(page), { choice: "accepted", savedTheme: "black", theme: "black" });
  assert.ok(await page.getByRole("button", { name: "Privacy preferences", exact: true }).evaluate(el => el === document.activeElement));
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "black", "Accepted theme must apply before the app loads");
  await page.locator(".contact-page-grid").waitFor();
  assert.equal(await banner.count(), 0);

  const second = await context.newPage();
  watch(second);
  await second.goto(`${baseURL}/booking`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Privacy preferences", exact: true }).click();
  await banner.getByRole("button", { name: "Reject optional", exact: true }).click();
  await second.waitForFunction(() => localStorage.getItem("routeco-theme") === null);
  assert.equal((await state(second)).choice, "rejected");
  await second.getByRole("button", { name: "Black theme", exact: true }).click();
  assert.equal((await state(second)).savedTheme, null, "Another tab must stop saving the theme after revocation");
  await second.close();

  const mobile = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  watch(mobile);
  // A legacy stored theme is ignored until acceptance and then removed.
  await mobile.addInitScript(() => {
    if (!localStorage.getItem("routeco-consent-v1")) localStorage.setItem("routeco-theme", "black");
  });
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.locator("#initial-loader").waitFor({ state: "detached" });
  assert.deepEqual(await state(mobile), { choice: null, savedTheme: null, theme: "gray" });
  for (const width of [320, 390, 768]) {
    await mobile.setViewportSize({ width, height: 568 });
    await mobile.waitForTimeout(100);
    const box = await mobile.locator(".privacy-banner").boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 568);
    for (const name of ["Accept", "Reject optional"]) {
      const bounds = await mobile.locator(".privacy-banner").getByRole("button", { name, exact: true }).boundingBox();
      assert.ok(bounds.width >= 44 && bounds.height >= 44, "Both choices need usable touch targets");
    }
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.getByRole("button", { name: "Black theme", exact: true }).tap();
  await mobile.locator(".privacy-banner summary").tap();
  await mobile.screenshot({ path: "artifacts/privacy-banner-mobile-black.png" });
  await mobile.locator(".privacy-banner").getByRole("button", { name: "Accept", exact: true }).tap();
  await mobile.waitForFunction(() => {
    const video = document.querySelector(".hero-video");
    return video && !video.paused && video.currentTime > 0;
  });
  assert.equal(await mobile.locator(".hero img").count(), 0);

  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(blocked);
  await blocked.addInitScript(() => {
    for (const method of ["getItem", "setItem", "removeItem"]) Storage.prototype[method] = () => { throw new DOMException("Storage blocked", "SecurityError"); };
  });
  await blocked.goto(`${baseURL}/contact`, { waitUntil: "networkidle" });
  await blocked.locator(".privacy-banner").getByRole("button", { name: "Reject optional", exact: true }).click();
  assert.equal(await blocked.locator(".privacy-banner").count(), 0);
  await blocked.getByRole("button", { name: "Black theme", exact: true }).click();
  assert.equal(await blocked.evaluate(() => document.documentElement.dataset.theme), "black");
  assert.deepEqual(errors, []);
  console.log("PASS: no optional storage before consent, equal accept/reject controls, saved decisions, revocation and cross-tab enforcement, early theme restoration, legacy storage cleanup, keyboard focus, mobile fit, video playback and blocked-storage fallback.");
} finally {
  await browser.close();
}
