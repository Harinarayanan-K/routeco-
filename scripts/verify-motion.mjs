import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { acceptPrivacy } from "./privacy-test-helpers.mjs";
import { PNG } from "pngjs";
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
  page.on("pageerror", (e) => errors.push(e.message));
  // Capture the entrance at DOM insertion, independent of browser/tool scheduling.
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const characters = document.querySelectorAll(
        ".hero-word .reveal-character",
      );
      if (characters.length !== 7) return;
      window.__routecoEarlyTitle = Array.from(characters, (element) => ({
        opacity: getComputedStyle(element).opacity,
        transform: getComputedStyle(element).transform,
      }));
      observer.disconnect();
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page
    .locator(".hero-word .reveal-character")
    .last()
    .waitFor({ state: "attached" });
  const early = await page.evaluate(() => window.__routecoEarlyTitle);
  assert.ok(
    early.some((e) => Number(e.opacity) < 0.5),
    "Title letters should start staggered",
  );
  await page.waitForTimeout(1700);
  const late = await page
    .locator(".hero-word .reveal-character")
    .evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity)));
  assert.ok(
    late.every((e) => e > 0.99),
    "Title letters should finish visible",
  );
  await acceptPrivacy(page);
  const canvas = page.locator(".silk-background canvas");
  console.log("RENDERER", await canvas.getAttribute("data-renderer"));
  assert.equal(await canvas.getAttribute("data-renderer"), "webgl");
  assert.equal(await canvas.getAttribute("data-material"), "liquid-gradient");
  assert.equal(await canvas.getAttribute("data-mapping"), "document");
  const speed = await canvas.evaluate((element) => {
    const gl = element.getContext("webgl2");
    const program = gl.getParameter(gl.CURRENT_PROGRAM);
    return gl.getUniform(program, gl.getUniformLocation(program, "u_speed"));
  });
  assert.ok(
    speed > 0 && speed < 0.1,
    "Background should drift at a gentle pace",
  );
  const before = Number(await canvas.getAttribute("data-time"));
  await page.waitForTimeout(300);
  assert.ok(
    Number(await canvas.getAttribute("data-time")) > before,
    "Material must animate",
  );
  assert.equal(
    await page
      .locator(".playback-control, .ambient-control, .delivery-motion-control")
      .count(),
    0,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => document.querySelector(".silk-background canvas")?.dataset.motion === "paused");
  const stopped = await canvas.getAttribute("data-time");
  await page.waitForTimeout(300);
  assert.equal(
    await canvas.getAttribute("data-time"),
    stopped,
    "Reduced motion must freeze the material automatically",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(150);
  assert.ok(
    Number(await canvas.getAttribute("data-time")) > Number(stopped),
    "Animation should resume automatically with normal motion preferences",
  );
  await page.screenshot({ path: "artifacts/reference-matched-hero.png" });
  await page.locator("#approach").scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  const introEarly = await page
    .locator(".word-reveal .reveal-word")
    .evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity)));
  assert.ok(
    introEarly.some((n) => n < 0.95),
    "Paragraph should reveal words in sequence",
  );
  await page.waitForTimeout(2400);
  assert.ok(
    (
      await page
        .locator(".word-reveal .reveal-word")
        .evaluateAll((els) =>
          els.map((e) => Number(getComputedStyle(e).opacity)),
        )
    ).every((n) => n > 0.99),
  );
  await page.screenshot({ path: "artifacts/reference-matched-silk.png" });
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await acceptPrivacy(mobile);
  await mobile.waitForTimeout(700);
  assert.equal(
    await mobile.locator(".reveal-character").count(),
    0,
    "Reduced motion should show unsplit static text",
  );
  assert.equal(
    await mobile.locator(".silk-background canvas").getAttribute("data-motion"),
    "paused",
  );
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await mobile.screenshot({ path: "artifacts/reference-matched-mobile.png" });

  // Compare the material itself at the reference's exact size, time, and scroll.
  const comparison = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await comparison.addInitScript(() => {
    window.__liquidTestTime = 0;
    const names = new WeakMap();
    const getLocation = WebGL2RenderingContext.prototype.getUniformLocation;
    WebGL2RenderingContext.prototype.getUniformLocation = function (
      program,
      name,
    ) {
      const location = getLocation.call(this, program, name);
      if (location) names.set(location, name);
      return location;
    };
    const uniform = WebGL2RenderingContext.prototype.uniform1f;
    WebGL2RenderingContext.prototype.uniform1f = function (location, value) {
      if (names.get(location) === "u_speed") value = 0.3;
      return uniform.call(
        this,
        location,
        names.get(location) === "u_time" ? window.__liquidTestTime : value,
      );
    };
  });
  await comparison.goto(baseURL, { waitUntil: "networkidle" });
  await comparison.addStyleTag({
    content:
      "body * { visibility: hidden !important } .silk-background, .silk-background canvas { visibility: visible !important }",
  });
  await comparison.evaluate(() => {
    window.scrollTo({ top: 1000, behavior: "instant" });
    window.dispatchEvent(new Event("resize"));
  });
  await comparison.waitForTimeout(100);
  const grayFrame = PNG.sync.read(
    await comparison.screenshot({
      path: "artifacts/routeco-gray-background.png",
    }),
  );
  let grayTotal = 0,
    darkestGray = 255,
    lightestGray = 0;
  for (let offset = 0; offset < grayFrame.data.length; offset += 4) {
    const [r, g, b] = grayFrame.data.subarray(offset, offset + 3);
    assert.ok(
      Math.max(r, g, b) - Math.min(r, g, b) <= 1,
      "Routeco surfaces should use the client’s neutral gray palette",
    );
    grayTotal += r;
    darkestGray = Math.min(darkestGray, r);
    lightestGray = Math.max(lightestGray, r);
  }
  const grayMean = grayTotal / (grayFrame.width * grayFrame.height);
  assert.ok(
    grayMean > 72 && grayMean < 105,
    `Neutral gray background luminance: ${grayMean.toFixed(1)}`,
  );
  assert.ok(
    lightestGray - darkestGray <= 22,
    "Gray highlights should remain softly graded",
  );

  // Measure the ambient folds separately from the approved static silver lighting.
  await comparison.addStyleTag({
    content: ".silk-background { background: #4c4c4c !important }",
  });
  const folds = PNG.sync.read(await comparison.screenshot());
  let foldMin = 255,
    foldMax = 0;
  for (let offset = 0; offset < folds.data.length; offset += 4) {
    foldMin = Math.min(foldMin, folds.data[offset]);
    foldMax = Math.max(foldMax, folds.data[offset]);
  }
  assert.ok(
    foldMax - foldMin >= 7 && foldMax - foldMin <= 14,
    "Moving folds should be visible while retaining soft contrast",
  );

  // Isolate pattern and timing from the client's intentional palette change.
  // Temporarily apply the original fixture palette only inside this test browser.
  const referencePalette = JSON.parse(
    await readFile(
      new URL("./fixtures/liquid/reference-palette.json", import.meta.url),
      "utf8",
    ),
  );
  await comparison.addStyleTag({
    content:
      ".silk-background canvas { opacity: 1 !important; filter: none !important }",
  });
  await comparison.evaluate((palette) => {
    const gl = document
      .querySelector(".silk-background canvas")
      .getContext("webgl2");
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1024,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(palette),
    );
    window.dispatchEvent(new Event("resize"));
  }, referencePalette);
  const states = [
    { time: 0, scroll: 1000 },
    { time: 5, scroll: 1000 },
    { time: 12, scroll: 2500 },
  ];
  for (const state of states) {
    await comparison.evaluate(({ time, scroll }) => {
      window.__liquidTestTime = time;
      window.scrollTo({ top: scroll, behavior: "instant" });
      window.dispatchEvent(new Event("resize"));
    }, state);
    await comparison.waitForTimeout(100);
    const name = `t${state.time}-y${state.scroll}.png`;
    const actual = PNG.sync.read(
      await comparison.screenshot({ path: `artifacts/liquid-${name}` }),
    );
    const expected = PNG.sync.read(
      await readFile(new URL(`./fixtures/liquid/${name}`, import.meta.url)),
    );
    assert.equal(actual.width, expected.width);
    assert.equal(actual.height, expected.height);
    let totalError = 0,
      matchingPixels = 0;
    for (let offset = 0; offset < actual.data.length; offset += 4) {
      let largest = 0;
      for (let channel = 0; channel < 3; channel++) {
        const difference = Math.abs(
          actual.data[offset + channel] - expected.data[offset + channel],
        );
        totalError += difference;
        largest = Math.max(largest, difference);
      }
      if (largest <= 2) matchingPixels++;
    }
    const pixels = actual.width * actual.height;
    const meanError = totalError / (pixels * 3);
    assert.ok(
      meanError < 0.15,
      `${name}: reference image mean error ${meanError.toFixed(4)} exceeds tolerance`,
    );
    assert.ok(
      matchingPixels / pixels > 0.995,
      `${name}: background pattern does not match the reference`,
    );
    console.log(
      `Reference ${name}: mean channel difference ${meanError.toFixed(4)} / 255`,
    );
  }
  // The new video-inspired globe is confined to the Global Network section.
  await page.bringToFront();
  const globe = page.locator("#network .rotating-network canvas");
  assert.equal(await page.locator(".logistics-background").count(), 0);
  await globe.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  assert.equal(await globe.getAttribute("data-material"), "rotating-globe");
  const globeFrame = await globe.evaluate((el) => el.toDataURL());
  await page.waitForTimeout(600);
  assert.notEqual(
    await globe.evaluate((el) => el.toDataURL()),
    globeFrame,
    "Land should rotate inside Global Network",
  );
  await page.getByRole("tab", { name: "Europe", exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(
    await page.locator(".rotating-network > *").count(),
    1,
    "The globe illustration should contain only its canvas, without captions or icons",
  );
  assert.ok(
    await globe.evaluate((canvas) => {
      const ctx = canvas.getContext("2d");
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const scale = Math.min(canvas.width / 800, canvas.height / 590);
      const cx = canvas.width / 2,
        cy = canvas.height / 2 - 5 * scale;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          if (
            Math.hypot(x - cx, y - cy) > 237 * scale &&
            pixels[(y * canvas.width + x) * 4 + 3] > 0
          )
            return false;
        }
      }
      return true;
    }),
    "No icons or orbital decorations should appear outside the globe",
  );
  for (const [name, index, count] of [
    ["GCC", 2, 1],
    ["Asia", 0, 1],
    ["Africa & Americas", 3, 2],
    ["Europe", 1, 1],
  ]) {
    await page.getByRole("tab", { name, exact: true }).click();
    await page.waitForTimeout(80);
    assert.equal(await globe.getAttribute("data-region"), String(index));
    assert.equal(await globe.getAttribute("data-route-count"), String(count));
    assert.ok(
      Number(await globe.getAttribute("data-route-progress")) < 0.6,
      `${name}: selection should restart the route reveal`,
    );
    assert.match(
      await page.locator(".rotating-network").getAttribute("aria-label"),
      new RegExp(name),
    );
    await page.waitForTimeout(1800);
    assert.equal(
      await globe.getAttribute("data-route-progress"),
      "1.000",
      `${name}: the complete route should appear`,
    );
    await page.screenshot({ path: `artifacts/network-route-${index}.png` });
  }
  await page.screenshot({ path: "artifacts/rotating-network-desktop.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await globe.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const pausedGlobe = await globe.evaluate((el) => el.toDataURL());
  await page.waitForTimeout(400);
  assert.equal(
    await globe.evaluate((el) => el.toDataURL()),
    pausedGlobe,
    "Reduced motion should freeze the network globe as well as the background",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await globe.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  assert.notEqual(await globe.evaluate((el) => el.toDataURL()), pausedGlobe);
  await mobile.bringToFront();
  const mobileGlobe = mobile.locator("#network .rotating-network canvas");
  await mobileGlobe.scrollIntoViewIfNeeded();
  await mobile.waitForTimeout(700);
  assert.equal(await mobileGlobe.getAttribute("data-motion"), "paused");
  await mobile.getByRole("tab", { name: "GCC", exact: true }).click();
  await mobile.waitForTimeout(150);
  assert.equal(await mobileGlobe.getAttribute("data-region"), "2");
  assert.equal(
    await mobileGlobe.getAttribute("data-route-progress"),
    "1.000",
    "Reduced motion should show the selected route immediately",
  );
  const stillGlobe = await mobileGlobe.evaluate((el) => el.toDataURL());
  await mobile.waitForTimeout(300);
  assert.equal(await mobileGlobe.evaluate((el) => el.toDataURL()), stillGlobe);
  await mobile.screenshot({ path: "artifacts/rotating-network-mobile.png" });
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: balanced neutral gray palette, text reveals, WebGL, automatic reduced-motion handling, no pause/play buttons, mobile, reduced motion, three motion-reference comparisons, and globe route marking for all four regions.",
  );
} finally {
  await browser.close();
}
