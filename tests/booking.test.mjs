import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  bookingConfig,
  resolveBookingDestination,
  trackBookingHandoff,
} from "../src/booking.js";
import {
  catalogueEntries,
  catalogueUrl,
  pageContext,
  routes,
} from "../src/catalogue.js";
import { renderPage } from "../src/views.js";
import { renderDocument } from "../scripts/render.mjs";

const defaultUrl = "https://book.thepipehotel.com/en";
const mapping = {
  defaultBookingUrl: defaultUrl,
  branchBookingUrls: {
    yeonnam: "https://book.thepipehotel.com/en/verified-branch-example",
  },
  roomBookingUrls: {
    "yeonnam/twin": "https://book.thepipehotel.com/en/verified-room-example",
  },
};

test("unmapped branches, rooms and languages use only the confirmed English entry", () => {
  assert.deepEqual(bookingConfig.branchBookingUrls, {});
  assert.deepEqual(bookingConfig.roomBookingUrls, {});
  for (const language of ["en", "ko", "ja"]) {
    assert.deepEqual(
      resolveBookingDestination({
        branchId: "yeonnam",
        roomId: "twin",
        language,
      }),
      { url: defaultUrl, type: "default" },
    );
  }
});
test("an exact branch-scoped room wins over a branch, then the default", () => {
  assert.equal(
    resolveBookingDestination({ branchId: "yeonnam", roomId: "twin" }, mapping)
      .type,
    "room",
  );
  assert.equal(
    resolveBookingDestination(
      { branchId: "yeonnam", roomId: "standard-double" },
      mapping,
    ).type,
    "branch",
  );
  assert.deepEqual(
    resolveBookingDestination(
      { branchId: "myeongdong", roomId: "twin" },
      mapping,
    ),
    { url: defaultUrl, type: "default" },
  );
  assert.equal(
    resolveBookingDestination(
      { branchId: "toString", roomId: "__proto__" },
      mapping,
    ).url,
    defaultUrl,
  );
});
test("legacy booking conditions never filter the static catalogue", () => {
  const query =
    "?branch=yeonnam&checkin=invalid&checkout=1990-01-01&guests=999&rooms=0&promo=OLD&utm_source=review";
  const context = pageContext("/rooms", query);
  assert.equal(context.branchId, "yeonnam");
  assert.equal(catalogueEntries(context.branchId).length, 3);
  assert.equal(
    catalogueUrl("/rooms/twin", context.branchId),
    "/rooms/twin?branch=yeonnam",
  );
});
test("room context uses a location that actually includes the showcased concept", () => {
  assert.equal(pageContext("/rooms/studio").branchId, "yongsan");
  assert.equal(
    pageContext("/rooms/studio", "?branch=yeonnam").branchId,
    "yongsan",
  );
  assert.equal(
    pageContext("/rooms/twin", "?branch=unknown").branchId,
    "myeongdong",
  );
  assert.equal(pageContext("/rooms/not-a-room").page, "404");
  assert.equal(catalogueUrl("/rooms", '\"><script>'), "/rooms");
});
test("catalogue room types stay independent of reservation inputs", () => {
  assert.equal(catalogueEntries().length, 10);
  assert.equal(catalogueEntries("yongsan").length, 1);
  assert.equal(catalogueEntries("yeonnam", "studio").length, 0);
  assert.equal(catalogueEntries("yeonnam", "twin").length, 1);
});
const link = {
  dataset: {
    bookingPosition: "room-detail",
    branchKey: "yeonnam",
    roomKey: "twin",
    destinationType: "default",
  },
};
test("handoff analytics stays optional and failure cannot throw into navigation", () => {
  const context = { pathname: "/rooms/twin", language: "ko" };
  assert.doesNotThrow(() => trackBookingHandoff(link, context, {}));
  assert.doesNotThrow(() =>
    trackBookingHandoff(link, context, {
      gtag() {
        throw new Error("tracker blocked");
      },
    }),
  );
});
test("existing GA4 and GTM do not double-count or receive booking/personal inputs", () => {
  const calls = [],
    dataLayer = [];
  trackBookingHandoff(
    link,
    { pathname: "/rooms/twin", language: "ko" },
    { gtag: (...args) => calls.push(args), dataLayer },
  );
  assert.equal(calls.length, 1);
  assert.deepEqual(dataLayer, []);
  assert.equal(calls[0][0], "event");
  assert.equal(calls[0][1], "booking_handoff");
  assert.deepEqual(Object.keys(calls[0][2]).sort(), [
    "branch_key",
    "cta_position",
    "destination_type",
    "language",
    "page_path",
    "room_key",
  ]);
  trackBookingHandoff(link, { pathname: "/", language: "en" }, { dataLayer });
  assert.equal(dataLayer[0].event, "booking_handoff");
});
test("all public pages contain native booking links in their server-rendered HTML", async () => {
  const template = await readFile("src/index.html", "utf8");
  for (const pathname of routes) {
    const html = renderDocument(template, { pathname });
    assert.match(
      html,
      /<a [^>]*href="https:\/\/book\.thepipehotel\.com\/en"[^>]*data-booking-handoff/,
    );
    assert.doesNotMatch(
      html,
      /PIPE:APP|type="date"|promo-form|confirm-reservation|newsletter-form|\$\d|₩\d|AggregateRating|priceCurrency/,
    );
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  }
});
test("Korean CTAs explain the verified English destination and generic fallback", () => {
  const { markup } = renderPage({
    pathname: "/rooms/twin",
    search: "?branch=yeonnam",
    language: "ko",
  });
  assert.match(markup, /예약 페이지는 영어로 제공됩니다\./);
  assert.match(markup, /원하시는 지점과 날짜를 선택해/);
  assert.doesNotMatch(markup, /book\.thepipehotel\.com\/(ko|ja)/);
});
