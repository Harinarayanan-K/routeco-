import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { acceptPrivacy } from "./privacy-test-helpers.mjs";

const baseURL = process.env.ROUTECO_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: process.env.ROUTECO_BROWSER_CHANNEL || "chrome", headless: true });
await mkdir("artifacts/chat", { recursive: true });
const errors = [], sent = [];
const watch = page => {
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => { if (request.method() === "POST") sent.push(request.url()); });
};
const panel = page => page.getByRole("dialog", { name: "Routeco concierge", exact: true });
async function open(page) {
  await page.getByRole("button", { name: "Open Routeco chat", exact: true }).click();
  await panel(page).waitFor();
}
async function send(page, text) {
  await panel(page).getByLabel("Your message", { exact: true }).fill(text);
  await panel(page).getByRole("button", { name: "Send message", exact: true }).click();
}
const last = page => panel(page).locator(".chat-message-assistant").last();
const restart = page => panel(page).getByRole("button", { name: "Start new conversation", exact: true }).click();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  watch(page);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await acceptPrivacy(page);
  await page.getByRole("button", { name: "Open Routeco chat", exact: true }).focus();
  await page.keyboard.press("Enter");
  await panel(page).waitFor();
  assert.equal(await panel(page).evaluate(el => el.matches(":modal")), false);
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden", "Desktop chat must not lock page scrolling");
  assert.ok(await panel(page).getByLabel("Your message", { exact: true }).evaluate(el => el === document.activeElement));
  assert.ok(await panel(page).getByRole("button", { name: "Send message", exact: true }).isDisabled());
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector(".routeco-chat-panel")).opacity) > 0.99);
  await page.screenshot({ path: "artifacts/chat/welcome-gray.png" });
  await page.getByRole("button", { name: "Black theme", exact: true }).click();
  assert.equal(await panel(page).evaluate(el => getComputedStyle(el).backgroundColor), "rgb(16, 16, 18)");
  await page.screenshot({ path: "artifacts/chat/welcome-black.png" });

  await send(page, "What services do you offer?");
  assert.equal(await last(page).getByRole("button").count(), 6);
  await last(page).getByRole("button", { name: "Air freight", exact: true }).click();
  assert.match(await last(page).innerText(), /airline space out of Dubai/);
  assert.equal(await last(page).getByRole("link", { name: "Explore air freight", exact: true }).getAttribute("href"), "/services/air-freight");
  await last(page).getByRole("button", { name: "Plan a shipment", exact: true }).click();
  assert.match(await last(page).innerText(), /air freight shipment.*collect/s);
  await send(page, "What are your office hours?");
  assert.match(await last(page).innerText(), /Monday–Saturday, 9am–6pm Dubai time/);
  await last(page).getByRole("button", { name: "Continue my quote", exact: true }).click();
  await send(page, "Dubai, UAE");
  await send(page, "Frankfurt, Germany");
  await send(page, "2 pallets of garments, 200kg, ready next Tuesday");
  const summary = panel(page).locator(".chat-quote-summary").last();
  assert.match(await summary.innerText(), /Air freight/);
  assert.match(await summary.innerText(), /Frankfurt, Germany/);
  assert.match(await last(page).innerText(), /Nothing has been sent yet/);
  assert.match(await last(page).getByRole("link", { name: "Open email draft", exact: true }).getAttribute("href"), /^mailto:info@routeco.ae\?/);
  await page.screenshot({ path: "artifacts/chat/prepared-quote.png" });
  await last(page).getByRole("link", { name: "Review quote details", exact: true }).click();
  await page.waitForURL("**/booking");
  assert.equal(new URL(page.url()).search, "", "Shipment details must not be exposed in URL parameters");
  const form = page.getByRole("form", { name: "Request a freight quote", exact: true });
  assert.equal(await form.getByLabel("Moving from", { exact: true }).inputValue(), "Dubai, UAE");
  assert.equal(await form.getByLabel("Moving to", { exact: true }).inputValue(), "Frankfurt, Germany");
  assert.equal(await form.getByRole("textbox", { name: "Cargo details", exact: true }).inputValue(), "2 pallets of garments, 200kg, ready next Tuesday");
  assert.equal(await form.getByLabel("Service", { exact: true }).inputValue(), "Air freight");
  assert.equal(await form.getByLabel("Your name", { exact: true }).inputValue(), "");
  assert.equal(await page.locator(".routeco-chat-panel").getAttribute("open"), null);
  await open(page);
  assert.match(await summary.innerText(), /Frankfurt, Germany/, "Conversation survives normal site navigation");

  await restart(page);
  await send(page, "Where is my shipment? Track booking ABC123");
  assert.match(await last(page).innerText(), /can’t access live shipment records/);
  await last(page).getByRole("link", { name: "Request a shipment update", exact: true }).click();
  await page.waitForURL("**/tracking");
  await open(page);
  await restart(page);
  await send(page, "How long does sea freight take?");
  assert.match(await last(page).innerText(), /before confirming transit times/);
  await send(page, "How much is sea freight?");
  assert.match(await last(page).innerText(), /team confirms pricing/);
  assert.match(await last(page).innerText(), /sea freight shipment/);
  await last(page).getByRole("button", { name: "Cancel quote", exact: true }).click();
  await send(page, "Can I talk to a human?");
  assert.match(await last(page).innerText(), /info@routeco.ae/);
  assert.equal(await last(page).getByRole("link", { name: "Call Routeco", exact: true }).getAttribute("href"), "tel:+97143412551");
  await send(page, "<img src=x onerror=window.chatXss=true>");
  assert.equal(await page.evaluate(() => window.chatXss), undefined);
  assert.equal(await panel(page).locator(".chat-message-user img").count(), 0);
  await panel(page).getByLabel("Your message", { exact: true }).fill("First line");
  const count = await panel(page).locator(".chat-message").count();
  await panel(page).getByLabel("Your message", { exact: true }).dispatchEvent("keydown", { key: "Enter", isComposing: true });
  assert.equal(await panel(page).locator(".chat-message").count(), count, "IME composition must not submit an unfinished message");
  await page.keyboard.press("Shift+Enter");
  assert.equal(await panel(page).locator(".chat-message").count(), count);
  assert.match(await panel(page).getByLabel("Your message", { exact: true }).inputValue(), /\n$/);
  await page.keyboard.press("Escape");
  await panel(page).waitFor({ state: "hidden" });
  assert.ok(await page.getByRole("button", { name: "Open Routeco chat", exact: true }).evaluate(el => el === document.activeElement));
  await page.reload({ waitUntil: "networkidle" });
  await open(page);
  assert.equal(await panel(page).locator(".chat-message").count(), 1, "Chat messages must not persist to storage after reload");
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), ["routeco-consent-v1", "routeco-theme"], "Chat must not add its own browser-storage records");
  await panel(page).getByRole("button", { name: "Close chat", exact: true }).click();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  watch(mobile);
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.locator("#initial-loader").waitFor({ state: "detached" });
  const consent = mobile.locator(".privacy-banner");
  const launcher = mobile.getByRole("button", { name: "Open Routeco chat", exact: true });
  await launcher.waitFor();
  await mobile.waitForTimeout(100);
  let dock = await launcher.boundingBox(), banner = await consent.boundingBox();
  assert.ok(dock.y + dock.height <= banner.y, "The floating button must sit above the privacy banner on mobile");
  await consent.getByText("What we store", { exact: true }).tap();
  await mobile.waitForTimeout(100);
  dock = await launcher.boundingBox(); banner = await consent.boundingBox();
  assert.ok(dock.y >= 0 && dock.y + dock.height <= banner.y);
  await consent.getByRole("button", { name: "Reject optional", exact: true }).tap();
  await mobile.getByRole("button", { name: "Black theme", exact: true }).tap();
  await launcher.tap();
  await panel(mobile).waitFor();
  assert.equal(await panel(mobile).evaluate(el => el.matches(":modal")), true);
  assert.equal(await mobile.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
  for (let tab = 0; tab < 12; tab++) {
    await mobile.keyboard.press("Tab");
    assert.ok(await panel(mobile).evaluate(el => el.contains(document.activeElement)), "Mobile modal keeps keyboard focus inside the chat");
  }
  await mobile.screenshot({ path: "artifacts/chat/mobile-black.png" });
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [768, 600], [1440, 1000]]) {
    await mobile.setViewportSize({ width, height });
    await mobile.waitForTimeout(120);
    const bounds = await panel(mobile).boundingBox();
    assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1, `Chat must fit ${width}×${height}`);
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await mobile.setViewportSize({ width: 390, height: 844 });
  await panel(mobile).getByRole("button", { name: "Explore services", exact: true }).tap();
  await last(mobile).getByRole("button", { name: "Sea freight", exact: true }).tap();
  await last(mobile).getByRole("link", { name: "Explore sea freight", exact: true }).tap();
  await mobile.waitForURL("**/services/sea-freight");
  assert.equal(await mobile.locator(".routeco-chat-panel").getAttribute("open"), null);
  assert.notEqual(await mobile.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
  assert.equal(await mobile.evaluate(() => localStorage.getItem("routeco-theme")), null, "Chat works after rejecting optional preference storage");

  const contextual = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
  watch(contextual);
  await contextual.addInitScript(() => localStorage.setItem("routeco-consent-v1", "rejected"));
  await contextual.goto(`${baseURL}/services/air-freight`, { waitUntil: "networkidle" });
  await contextual.getByRole("button", { name: "Open Routeco chat", exact: true }).focus();
  await contextual.locator(".routeco-chat-panel").waitFor({ state: "attached" });
  await contextual.locator('.related-card[href="/services/sea-freight"]').click();
  await contextual.waitForURL("**/services/sea-freight");
  await open(contextual);
  assert.match(await last(contextual).innerText(), /Exploring sea freight/,
    "A preloaded but unused assistant must greet visitors for the current service page");
  await last(contextual).getByRole("button", { name: "Plan a shipment", exact: true }).click();
  assert.match(await last(contextual).innerText(), /sea freight shipment/);
  assert.deepEqual(sent, [], "The guided assistant must not transmit chat messages");
  assert.deepEqual(errors, []);
  console.log("PASS: branded desktop/mobile chat, guided service answers, quote collection and prefilled form, human handoff, honest rates/status, safe text rendering, keyboard/IME-friendly input, session-only messages, privacy-banner spacing, theme support and responsive modal behavior.");
} finally {
  await browser.close();
}
