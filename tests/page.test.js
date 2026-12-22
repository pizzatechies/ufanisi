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

async function open({ live = false, blockScripts = false, width = 390, reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion });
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

test.describe("page", { concurrency: 4 }, () => {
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
  assert.equal(await page.locator("#visit").evaluate((el) => getComputedStyle(el.querySelector("h2")).opacity), "1");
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

test("Ask turns an unknown fact into a ready question", async () => {
  const page = await open();
  await page.getByRole("button", { name: "Ask: How long is the course?" }).click();
  assert.equal(await page.locator("#preview-message").innerText(), "Hello Ufanisi Beauty College, I have a question: How long is the course?");
});

test("the message writes itself while the form is filled in", async () => {
  const page = await open();
  await page.fill("#name", "Test Student");
  await page.getByRole("button", { name: "In a few months" }).click();
  assert.equal(await page.inputValue("#intake"), "In a few months");
  assert.match(await page.locator("#draft").innerText(), /Name: Test Student\nPreferred intake: In a few months/);
});

test("start-date buttons respond even straight after a jump", async () => {
  const page = await open();
  for (const name of ["As soon as possible", "In a few months", "Not sure yet"]) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.getByRole("button", { name }).click();
    assert.equal(await page.inputValue("#intake"), name);
  }
});

test("menu marks the section on screen", async () => {
  const page = await open({ reducedMotion: "reduce" });
  for (const name of ["Fees", "Visit"]) {
    await page.locator("nav").getByText(name).click();
    await page.waitForFunction((n) => document.querySelector("nav [aria-current]")?.textContent === n, name, { timeout: 3000 });
  }
});

const moving = (page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
const hidden = (page) => page.evaluate(() => [...document.querySelectorAll(".enter")].filter((el) => getComputedStyle(el).opacity !== "1").length);

test("every looping animation moves, and rests off screen", async () => {
  const page = await open({ width: 1280 }); // wide enough to see the tools strip straight away
  await page.waitForTimeout(2900);
  const sample = () => page.evaluate(() =>
    [[".halo"], [".sway"], [".earring"], [".belt-items"], [".belt svg"], [".snip-a"], [".kanga", "::before"], [".whatsapp", "::before"]]
      .map(([sel, pseudo]) => getComputedStyle(document.querySelector(sel), pseudo).transform));
  const hero = [await sample()];
  for (let i = 0; i < 4; i++) { await page.waitForTimeout(350); hero.push(await sample()); }
  const moved = (list, i) => new Set(list.map((s) => s[i])).size > 1;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !moved(hero, i)), [6], "only the footer cloth rests at the top");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const footer = [await sample()];
  for (let i = 0; i < 4; i++) { await page.waitForTimeout(350); footer.push(await sample()); }
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !moved(footer, i)), [0, 1, 2, 3, 4, 5], "hero and tools rest at the bottom");
});

test("one-off animations play each time they are triggered", async () => {
  const page = await open();
  await page.evaluate(() => {
    window.played = [];
    addEventListener("animationstart", (e) => played.push(e.animationName), true);
  });
  const plays = async (name, act) => {
    for (let round = 0; round < 2; round++) {
      await page.waitForTimeout(700);
      await page.evaluate(() => { played.length = 0; });
      await act(round);
      await page.waitForFunction((n) => played.includes(n), name, { timeout: 3000 });
    }
  };
  await plays("pop", (round) => page.fill("#questions", `Hello ${round}`));
  await plays("shake", () => page.click("#apply-form [type=submit]"));
  await plays("paint", () => page.locator(".nail").first().click());
  await plays("bubble", async () => { await page.click("#whatsapp"); await page.waitForTimeout(500); await page.getByRole("button", { name: "Close" }).click(); });
  await plays("strand", () => page.click("#braids"));
});

test("devices that ask for less motion get a still, complete page", async () => {
  const page = await open({ reducedMotion: "reduce" });
  assert.equal(await moving(page), 0);
  assert.equal(await hidden(page), 0);
});

test("animations can be paused, which also reveals everything", async () => {
  const page = await open();
  assert.ok((await moving(page)) > 0);
  assert.ok((await hidden(page)) > 0);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await page.waitForTimeout(400); // colour changes already under way may finish
  assert.equal(await moving(page), 0);
  assert.equal(await hidden(page), 0);
});

test("sections skipped by a jump appear when scrolling back up", async () => {
  const page = await open();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, -300); await page.waitForTimeout(40); }
  await page.waitForTimeout(1500);
  assert.equal(await hidden(page), 0);
});

test("everything is visible after scrolling through", async () => {
  const page = await open();
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(40); }
  await page.waitForTimeout(1500);
  assert.equal(await hidden(page), 0);
});
});
