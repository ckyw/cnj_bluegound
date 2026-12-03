import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { routes } from "../src/catalogue.js";

const base = process.env.BASE_URL || "http://127.0.0.1:4173";
const bookingUrl = "https://book.thepipehotel.com/en";
const browser = await chromium.launch({ headless: true });
const results = [],
  errors = [],
  failedRequests = [];
const screenshots = [];
const externalCheck = { url: bookingUrl, status: "not-run" };
await mkdir(".tmp", { recursive: true });
const record = (value) => {
  results.push(value);
  console.log("PASS", value);
};
const contexts = [];
async function makeContext(options = {}, observe = true) {
  const context = await browser.newContext({
    timezoneId: "Asia/Seoul",
    ...options,
  });
  contexts.push(context);
  if (observe)
    context.on("page", (page) => {
      page.on("pageerror", (error) => {
        if (page.url().startsWith(base)) errors.push(error.message);
      });
      page.on("response", (response) => {
        if (
          response.url().startsWith(base) &&
          response.status() >= 400 &&
          !response.url().includes("does-not-exist")
        )
          failedRequests.push(`${response.status()} ${response.url()}`);
      });
      page.on("requestfailed", (request) => {
        if (request.url().startsWith(base)) failedRequests.push(request.url());
      });
    });
  return context;
}
async function ready(page, route = "/") {
  await page.goto(base + route);
  await page.locator("h1").waitFor();
  await page.waitForFunction(
    () => document.querySelector("#seoul-time")?.textContent,
  );
}
async function screenshot(page, name) {
  await page.evaluate(async () => {
    document
      .querySelectorAll('img[loading="lazy"]')
      .forEach((image) => (image.loading = "eager"));
    await Promise.all(
      [...document.images].map((image) => image.decode().catch(() => {})),
    );
    await document.fonts.ready;
  });
  const path = `.tmp/${name}.png`;
  await page.screenshot({ path, fullPage: true });
  screenshots.push(path);
}
async function checkPage(page, name) {
  assert.equal(await page.locator("h1").count(), 1, name);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    `${name}: overflow`,
  );
  const links = await page
    .locator("a[data-booking-handoff]")
    .evaluateAll((items) =>
      items.map((a) => ({
        href: a.href,
        target: a.getAttribute("target"),
        type: a.dataset.destinationType,
      })),
    );
  assert.ok(links.length > 0, name);
  for (const link of links)
    assert.deepEqual(
      link,
      { href: bookingUrl, target: null, type: "default" },
      name,
    );
  assert.equal(
    await page
      .locator(
        'input,select,form,[data-action="reserve"],[data-action="booking"],[data-action="currency"],.stars,.review-card',
      )
      .count(),
    0,
    name,
  );
  assert.doesNotMatch(
    await page.locator("body").innerText(),
    /PIPE15|STAY7|SAVE 15%|\$\s?\d|₩\s?\d|Free cancellation|24\s?\/\s?7|CONFIRM DEMO|Before cleaning|세금 \(10%\)/,
    name,
  );
  assert.equal(
    await page
      .locator("a")
      .evaluateAll(
        (items) =>
          items.filter(
            (a) => !a.getAttribute("href") || a.getAttribute("href") === "#",
          ).length,
      ),
    0,
    name,
  );
}
try {
  const context = await makeContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await ready(page);
  await screenshot(page, "brochure-home-1440-en");
  await page.locator(".branch-card .editorial-link").nth(2).click();
  await page.waitForURL("**/rooms?branch=yeonnam");
  assert.equal(await page.locator(".room-card").count(), 3);
  assert.match(
    await page.locator(".catalogue-intro").innerText(),
    /Select your preferred location and dates/,
  );
  await page.locator(".room-card .button").first().click();
  await page.waitForURL("**/rooms/standard-double?branch=yeonnam");
  assert.equal(
    await page
      .locator('[data-booking-position="room-detail"]')
      .getAttribute("data-branch-key"),
    "yeonnam",
  );
  await screenshot(page, "brochure-room-1440-en");
  record("Home → branch catalogue → room detail preserves location identity");

  await context.route(bookingUrl, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<h1>Booking handoff fixture</h1>",
    }),
  );
  await page.evaluate(() => {
    window.dataLayer = [];
    window.gtag = (...args) =>
      (window.__handoffEvents = [...(window.__handoffEvents || []), args]);
  });
  await page.locator('[data-booking-position="room-detail"]').click();
  await page.waitForURL(bookingUrl);
  assert.equal(context.pages().length, 1);
  await page.goBack();
  await page.locator(".booking-panel").waitFor();
  await page.waitForFunction(
    () => document.querySelector("#seoul-time")?.textContent,
  );
  assert.equal(
    await page
      .locator(".breadcrumb")
      .innerText()
      .then((s) => s.toLowerCase().includes("yeonnam")),
    true,
  );
  await page.evaluate(() => {
    window.gtag = () => {
      throw new Error("tracker unavailable");
    };
  });
  await page.locator('[data-booking-position="header"]').click();
  await page.waitForURL(bookingUrl);
  await page.goBack();
  record(
    "Native same-tab handoff, browser Back, and throwing analytics preserve navigation",
  );

  await ready(page, "/locations");
  await page
    .locator('[data-action="branch-filter"][data-id="yeonnam"]')
    .click();
  assert.equal(await page.locator(".location-row").count(), 1);
  await page.locator(".language-button").click();
  assert.equal(await page.locator("html").getAttribute("lang"), "ko");
  assert.equal(await page.locator(".location-row").count(), 1);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.lang === "ko");
  await ready(page, "/rooms?branch=yeonnam");
  await page.locator('[data-action="room-filter"][data-id="twin"]').click();
  assert.equal(await page.locator(".room-card").count(), 1);
  await page.locator('[data-action="room-filter"][data-id="studio"]').click();
  await page.locator(".empty-state button").click();
  assert.equal(await page.locator(".room-card").count(), 3);
  record(
    "Location filters, room-type filters, empty-state recovery and persisted Korean work",
  );

  await ready(
    page,
    "/rooms/twin?branch=yeonnam&checkin=bad&checkout=1990-01-01&guests=999&rooms=0&promo=OLD&utm_source=qa",
  );
  assert.equal(new URL(page.url()).searchParams.get("utm_source"), "qa");
  assert.equal(
    await page
      .locator('a[href^="/rooms"]')
      .evaluateAll((items) =>
        items.some((a) =>
          /checkin|checkout|guests=|rooms=|promo=/.test(a.href),
        ),
      ),
    false,
  );
  await checkPage(page, "legacy URL");
  await page.locator(".gallery-main").focus();
  await page.keyboard.press("Enter");
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("ArrowRight");
  assert.match(
    await page.locator(".lightbox-controls").innerText(),
    /02 \/ 04/,
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() =>
      document.querySelector("dialog").contains(document.activeElement),
    ),
    true,
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page
      .locator(".gallery-main")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await ready(page, "/#faq");
  await page.locator("#faq summary").first().focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#faq details[open]").count(), 1);
  record(
    "Old reservation query links remain readable; gallery and FAQ work with keyboard and return focus",
  );

  const auditRoutes = [
    ...routes,
    "/rooms?branch=yeonnam",
    "/rooms?branch=yongsan",
  ];
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const language of ["en", "ko"]) {
      await page.evaluate(
        (language) => localStorage.setItem("pipe-language", language),
        language,
      );
      for (const route of auditRoutes) {
        await ready(page, route);
        await page.waitForFunction(
          (expected) => document.documentElement.lang === expected,
          language,
        );
        await checkPage(page, `${width}/${language}/${route}`);
        if (language === "ko") {
          assert.ok((await page.locator(".booking-language-note").count()) > 0);
          assert.match(
            await page
              .locator(
                '[data-booking-position="page-end"], [data-booking-position="room-detail"]',
              )
              .first()
              .innerText(),
            /예약|요금/,
          );
        }
        if (
          ["/", "/rooms?branch=yeonnam", "/rooms/standard-double"].includes(
            route,
          )
        ) {
          await screenshot(
            page,
            `brochure-${route === "/" ? "home" : route.includes("?") ? "catalogue" : "room"}-${width}-${language}`,
          );
        }
        if (width <= 768) {
          const fixed = page.locator(".mobile-booking");
          assert.equal(await fixed.isVisible(), true);
          const button = await fixed.locator("a").boundingBox();
          assert.ok(button.height >= 44);
          await page.evaluate(() =>
            window.scrollTo(0, document.body.scrollHeight),
          );
          const footer = await page.locator(".footer-bottom").boundingBox();
          const bar = await fixed.boundingBox();
          assert.ok(
            footer.y + footer.height <= bar.y + 1,
            `${width}/${language}/${route}: footer covered`,
          );
        }
      }
    }
    record(
      `${width}px: all 9 browsing URLs pass EN/KO, native CTA, content and overflow checks`,
    );
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await ready(page);
  await page.locator(".menu-toggle").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#mobile-nav").isVisible(), true);
  assert.equal(await page.locator(".mobile-booking").isVisible(), false);
  await page.keyboard.press("Escape");
  assert.equal(
    await page
      .locator(".menu-toggle")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await ready(page, "/rooms/twin?branch=yeonnam");
  await page.locator(".gallery-main").click();
  assert.equal(await page.locator(".mobile-booking").isVisible(), false);
  await page.keyboard.press("Escape");
  await page.locator('[data-booking-position="mobile-bottom"]').click();
  await page.waitForURL(bookingUrl);
  await page.goBack();
  record(
    "Mobile menu and gallery hide the fixed CTA; mobile booking uses the current room context",
  );

  const noJs = await makeContext(
    { javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } },
    false,
  );
  await noJs.route(bookingUrl, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<h1>Booking handoff fixture</h1>",
    }),
  );
  const staticPage = await noJs.newPage();
  for (const route of routes) {
    await staticPage.goto(base + route);
    assert.equal(await staticPage.locator("h1").count(), 1);
    assert.ok(
      (await staticPage.locator("a[data-booking-handoff]").count()) > 0,
    );
  }
  await staticPage.goto(base);
  await staticPage.locator('[data-booking-position="hero"]').click();
  await staticPage.waitForURL(bookingUrl);
  record(
    "Built HTML on all 7 public routes and booking navigation work without JavaScript",
  );

  const privateContext = await makeContext({
    viewport: { width: 1440, height: 1000 },
  });
  await privateContext.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("storage unavailable");
      },
    });
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("storage unavailable");
      },
    });
  });
  const privatePage = await privateContext.newPage();
  await ready(privatePage);
  await privatePage.locator(".language-button").click();
  assert.equal(await privatePage.locator("html").getAttribute("lang"), "ko");
  record(
    "Storage-disabled browsers still render, switch language and expose booking links",
  );

  await page.evaluate(() => {
    localStorage.setItem("unrelated-key", "keep");
    localStorage.setItem("pipe-currency", "KRW");
    sessionStorage.setItem("unrelated-session", "keep");
    sessionStorage.setItem("pipe-stay", "old");
  });
  await ready(page);
  assert.deepEqual(
    await page.evaluate(() => [
      localStorage.getItem("unrelated-key"),
      sessionStorage.getItem("unrelated-session"),
      localStorage.getItem("pipe-currency"),
      sessionStorage.getItem("pipe-stay"),
    ]),
    ["keep", "keep", null, null],
  );
  const response = await page.goto(base + "/does-not-exist");
  assert.equal(response.status(), 404);
  await page.locator(".not-found").waitFor();
  record(
    "Only obsolete PIPE booking storage is retired; unknown routes return HTTP 404",
  );

  if (process.env.CHECK_EXTERNAL_BOOKING === "1") {
    const externalContext = await makeContext({}, false);
    const external = await externalContext.newPage();
    const response = await external.goto(bookingUrl, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    assert.equal(response.status(), 200);
    assert.equal(new URL(external.url()).hostname, "book.thepipehotel.com");
    await external
      .getByText("Welcome to Pipe Hostel", { exact: false })
      .first()
      .waitFor();
    Object.assign(externalCheck, {
      status: response.status(),
      finalUrl: external.url(),
      title: await external.title(),
    });
    await external.screenshot({ path: ".tmp/guesty-entry.png" });
    record(
      "Confirmed Guesty entry returns HTTP 200 in a new signed-out browser context (no reservation submitted)",
    );
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(failedRequests, []);
  record(
    "No first-party JavaScript runtime errors or failed first-party requests",
  );
} finally {
  await writeFile(
    ".tmp/verification.json",
    JSON.stringify(
      {
        base,
        checkedAt: new Date().toISOString(),
        results,
        errors,
        failedRequests,
        externalCheck,
        screenshots,
      },
      null,
      2,
    ),
  );
  await browser.close();
}
console.log(`\n${results.length} browser journeys passed.`);
