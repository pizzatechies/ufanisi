const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const site = path.join(__dirname, "../site");
const url = pathToFileURL(path.join(site, "index.html")).href;
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(() => browser.close());

async function open({ live = false, blockScripts = false, width = 390 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await context.newPage();
  page.outside = [];
  context.on("request", (r) => { if (/^https?:/.test(r.url())) page.outside.push(r.url()); });
  await context.route(/^https?:/, (r) => r.fulfill({ body: "stub" }));
  await context.route(/details\.js$/, (r) => {
    if (blockScripts) return r.abort();
    const source = fs.readFileSync(path.join(site, "details.js"), "utf8").replace(/demo: \w+/, `demo: ${!live}`);
    return r.fulfill({ contentType: "text/javascript", body: source });
  });
  await page.goto(url);
  return page;
}
async function fill(page, answers) {
  for (const [id, value] of Object.entries(answers)) await page.fill(`#${id}`, value);
  await page.click("#apply-form [type=submit]");
}
const BANNER = "Proposal, not the official site of Ufanisi Beauty College";

test("demo: marked as a proposal, even after scrolling", async () => {
  const page = await open();
  assert.match(await page.title(), /^Proposal/);
  await page.locator("#visit").scrollIntoViewIfNeeded();
  const banner = page.getByText(BANNER, { exact: true });
  const box = await banner.boundingBox();
  assert.ok(box.y >= 0 && box.y < 5, `banner at ${box.y}`);
});

test("demo: nothing dials, opens or leaves the page", async () => {
  const page = await open();
  assert.equal(await page.locator('a[href^="tel:"], a[href*="wa.me"], a[href*="whatsapp"]').count(), 0);
  await page.click("#whatsapp");
  assert.match(await page.locator("#preview").innerText(), /Nothing was sent/);
  await page.getByRole("button", { name: "Close" }).click();
  await fill(page, { name: "Test Student", phone: "0700 000 000", intake: "January" });
  assert.match(await page.locator("#preview-message").innerText(), /Name: Test Student\nPhone: 0700 000 000\nPreferred intake: January/);
  assert.equal(page.context().pages().length, 1);
  assert.deepEqual(page.outside, []);
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0);
});

test("form errors are shown, focused and cleared", async () => {
  const page = await open();
  await fill(page, { name: "  ", phone: "call me" });
  assert.equal(await page.locator("#name-error").innerText(), "Enter your name.");
  assert.match(await page.locator("#phone-error").innerText(), /full phone number/);
  assert.equal(await page.evaluate(() => document.activeElement.id), "name");
  assert.equal(await page.locator("#preview").isVisible(), false);
  await fill(page, { name: "Test", phone: "0700000000" });
  assert.equal(await page.locator("#name-error").innerText(), "");
  assert.equal(await page.locator("#preview").isVisible(), true);
});

test("typed HTML appears as plain text", async () => {
  const page = await open();
  await fill(page, { name: "<img src=x> & 💅", phone: "0700000000" });
  assert.match(await page.locator("#preview-message").innerText(), /<img src=x> & 💅/);
  assert.equal(await page.locator("#preview img").count(), 0);
});

test("if scripts fail, the proposal marking stays and the form can't submit", async () => {
  const page = await open({ blockScripts: true });
  assert.equal(await page.getByText(BANNER, { exact: true }).isVisible(), true);
  assert.equal(await page.locator("#apply-form [type=submit]").isDisabled(), true);
});

test("live: banner gone, calling and WhatsApp work", async () => {
  const page = await open({ live: true });
  assert.equal(await page.getByText(/proposal|demo/i).count(), 0);
  assert.doesNotMatch(await page.title(), /Proposal/);
  assert.equal(await page.locator("#phones a").first().getAttribute("href"), "tel:+254728549922");
  const popup = page.context().waitForEvent("page");
  await fill(page, { name: "Test", phone: "0700000000" });
  await popup;
  await assert.doesNotReject(async () => {
    for (let i = 0; i < 50 && !page.outside.length; i++) await page.waitForTimeout(50);
  });
  assert.match(page.outside[0], /^https:\/\/wa\.me\/254728549922\?text=Hello/);
});

test("no sideways scrolling, and unknown facts say so", async () => {
  for (const width of [320, 390, 1280]) {
    const page = await open({ width });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`);
    assert.equal(await page.locator("#fees .tbc").first().innerText(), "To be confirmed");
  }
});
