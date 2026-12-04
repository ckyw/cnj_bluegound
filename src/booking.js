// Only permanent destinations verified in a signed-out Guesty session belong here.
export const bookingConfig = Object.freeze({
  defaultBookingUrl: "https://book.thepipehotel.com/en",
  branchBookingUrls: Object.freeze({}),
  // Keys include the branch, e.g. "yeonnam/standard-double".
  roomBookingUrls: Object.freeze({}),
  // Add another language only after verifying its permanent booking URL.
  languageBookingUrls: Object.freeze({}),
});

export function resolveBookingDestination(
  { branchId, roomId, language = "en" } = {},
  config = bookingConfig,
) {
  const roomKey = branchId && roomId ? `${branchId}/${roomId}` : "";
  if (roomKey && Object.hasOwn(config.roomBookingUrls, roomKey)) {
    return { url: config.roomBookingUrls[roomKey], type: "room" };
  }
  if (branchId && Object.hasOwn(config.branchBookingUrls, branchId)) {
    return { url: config.branchBookingUrls[branchId], type: "branch" };
  }
  return {
    url: config.languageBookingUrls?.[language] || config.defaultBookingUrl,
    type: "default",
  };
}

export const bookingCopy = {
  en: {
    book: "BOOK YOUR STAY",
    availability: "CHECK AVAILABILITY",
    room: "VIEW RATES & AVAILABILITY",
    mobile: "VIEW RATES & BOOK",
    guidance:
      "View rates and availability on our official booking page. Select your preferred location and dates to continue.",
    mappedGuidance:
      "View rates, availability and booking conditions on our official booking page.",
    languageNote: "",
  },
  ko: {
    book: "예약하기",
    availability: "요금 및 예약 가능 여부 확인",
    room: "요금 및 예약 가능 여부 확인",
    mobile: "요금 확인 및 예약",
    guidance:
      "공식 예약 페이지에서 원하시는 지점과 날짜를 선택해 요금과 예약 가능 여부를 확인해 주세요.",
    mappedGuidance:
      "공식 예약 페이지에서 요금과 예약 가능 여부, 예약 조건을 확인해 주세요.",
    languageNote: "예약 페이지는 영어로 제공됩니다.",
  },
};

// Optional integration point. Link navigation never depends on analytics.
export function trackBookingHandoff(link, context, analytics = globalThis) {
  const properties = {
    cta_position: link.dataset.bookingPosition,
    page_path: context.pathname,
    branch_key: link.dataset.branchKey || "",
    room_key: link.dataset.roomKey || "",
    language: context.language,
    destination_type: link.dataset.destinationType,
  };
  try {
    if (typeof analytics.gtag === "function") {
      analytics.gtag("event", "booking_handoff", properties);
    } else if (Array.isArray(analytics.dataLayer)) {
      analytics.dataLayer.push({ event: "booking_handoff", ...properties });
    }
  } catch {
    // No preventDefault, waiting, or retry: the native anchor remains usable.
  }
}
