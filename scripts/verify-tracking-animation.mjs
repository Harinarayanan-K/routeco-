import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { acceptPrivacy } from "./privacy-test-helpers.mjs";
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
  await page.goto(`${baseURL}/#track`, { waitUntil: "networkidle" });
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  await acceptPrivacy(page);
  const scene = page.locator(".delivery-scene");
  const figure = page.locator(".delivery-illustration");
  await scene.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);
  assert.equal(await figure.getAttribute("data-motion"), "running");
  const state = () =>
    scene.evaluate((el) => {
      const marker = el.querySelector(".delivery-route-marker").getCTM();
      return {
        time: el.getCurrentTime(),
        paused: el.animationsPaused(),
        marker: [marker.e, marker.f],
        wheel: getComputedStyle(el.querySelector(".delivery-wheel")).transform,
      };
    });
  const start = await state();
  await page.waitForTimeout(400);
  const moving = await state();
  assert.ok(moving.time > start.time);
  assert.notDeepEqual(
    moving.marker,
    start.marker,
    "The phone-map marker should follow the route",
  );
  assert.notEqual(moving.wheel, start.wheel, "The truck wheels should rotate");
  await page.screenshot({ path: "artifacts/tracking-delivery-desktop.png" });

  assert.equal(
    await page
      .locator(".playback-control, .ambient-control, .delivery-motion-control")
      .count(),
    0,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  const stopped = await state();
  await page.waitForTimeout(400);
  assert.deepEqual(
    await state(),
    stopped,
    "Reduced motion should automatically freeze SVG and CSS motion together",
  );
  assert.equal(stopped.paused, true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(250);
  assert.ok(
    (await state()).time > stopped.time,
    "Tracking animation should resume automatically",
  );
  assert.equal(await figure.getAttribute("data-motion"), "running");

  await page.locator("#approach").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  assert.equal(
    await figure.getAttribute("data-motion"),
    "paused",
    "Offscreen illustrations should stop animating",
  );
  await scene.scrollIntoViewIfNeeded();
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

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
  });
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto(`${baseURL}/#track`, { waitUntil: "networkidle" });
  await mobile.locator("#initial-loader").waitFor({ state: "detached" });
  await acceptPrivacy(mobile);
  const mobileScene = mobile.locator(".delivery-scene");
  await mobileScene.scrollIntoViewIfNeeded();
  await mobile.waitForTimeout(400);
  assert.equal(
    await mobile.locator(".delivery-illustration").getAttribute("data-motion"),
    "paused",
  );
  assert.equal(await mobileScene.evaluate((el) => el.animationsPaused()), true);
  assert.equal(await mobile.locator(".delivery-motion-control").count(), 0);
  assert.equal(
    await mobile
      .locator(".delivery-wheel")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.equal(
    await mobile
      .locator(".delivery-parcel")
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  await mobile.screenshot({ path: "artifacts/tracking-delivery-mobile.png" });
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  const mobileInput = mobile.locator(".tracking-input");
  const mobileSubmit = mobile.getByRole("button", {
    name: "Get update",
    exact: true,
  });
  await mobileSubmit.scrollIntoViewIfNeeded();
  const fieldBounds = await mobileInput.boundingBox();
  const buttonBounds = await mobileSubmit.boundingBox();
  assert.ok(
    Math.abs(fieldBounds.width - buttonBounds.width) < 2,
    "The mobile input and action should share the same full width",
  );
  assert.ok(
    buttonBounds.y >= fieldBounds.y + fieldBounds.height,
    "The action should sit below the input, without squeezing its text",
  );
  await mobileSubmit.click();
  assert.ok(
    (await mobile.getByRole("alert").textContent()).includes(
      "booking confirmation",
    ),
  );
  await mobile.getByLabel("Your shipment reference").fill("RCO-2026-002");
  await mobileSubmit.click();
  assert.ok(
    (await mobile.getByRole("status").textContent()).includes("RCO-2026-002"),
  );
  await mobile.waitForFunction(() => {
    const result = document.querySelector(".tracking-result");
    return result && Number(getComputedStyle(result).opacity) > 0.99;
  });
  await mobile.screenshot({
    path: "artifacts/tracking-section-mobile-form.png",
  });

  await page.bringToFront();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await scene.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  assert.equal(await scene.evaluate((el) => el.animationsPaused()), true);
  assert.equal(await page.locator(".delivery-motion-control").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: delivery route motion, rotating wheels, automatic reduced-motion handling without pause/play buttons, offscreen suspension, existing reference-update form, mobile layout, and live reduced motion.",
  );
} finally {
  await browser.close();
}
