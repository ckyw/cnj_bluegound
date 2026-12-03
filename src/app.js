import { renderPage } from "./views.js";
import { pageContext } from "./catalogue.js";
import { trackBookingHandoff } from "./booking.js";
import { image, icon } from "./ui.js";

const $ = (selector, root = document) => root.querySelector(selector);
const modal = $("#modal");
let language = "en";
try {
  language = localStorage.getItem("pipe-language") === "ko" ? "ko" : "en";
  // Retire only this prototype's obsolete booking preferences.
  localStorage.removeItem("pipe-currency");
  sessionStorage.removeItem("pipe-stay");
} catch {
  // Browsing and booking links also work with storage disabled.
}
const t = (en, ko) => (language === "ko" ? ko : en);
const context = pageContext(
  location.pathname,
  location.search,
  document.body.dataset.page === "404" ? 404 : 200,
);
let locationFilter = "all";
let roomFilter = "all";
let modalTrigger;
let galleryIndex = 0;
const galleryImages = [
  context.branch?.id === "yongsan" ? "yongsan" : context.room?.image,
  "bathroom",
  "workspace",
  "amenities",
];
const galleryLabels = [
  ["Sleeping sanctuary", "침실 공간"],
  ["Private bathroom", "욕실"],
  ["A space to focus", "집중할 수 있는 공간"],
  ["Considered details", "세심한 디테일"],
];

function render() {
  const view = renderPage({
    pathname: location.pathname,
    search: location.search,
    language,
    locationFilter,
    roomFilter,
    status: context.page === "404" ? 404 : 200,
  });
  document.documentElement.lang = language;
  document.title = view.title;
  $("#app").innerHTML = view.markup;
  document.body.classList.remove("menu-open");
  updateTime();
}
function updateTime() {
  const time = $("#seoul-time");
  if (time) {
    time.textContent = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Seoul",
    }).format(new Date());
  }
}
function closeMenu(restoreFocus = false) {
  const nav = $("#mobile-nav");
  nav.hidden = true;
  const trigger = $(".menu-toggle");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-label", t("Open menu", "메뉴 열기"));
  trigger.innerHTML = icon("menu");
  document.body.classList.remove("menu-open");
  if (restoreFocus) trigger.focus();
}
function openModal(content, cls = "") {
  if (!modal.open) modalTrigger = document.activeElement;
  closeMenu();
  modal.className = cls;
  modal.innerHTML = `<button class="modal-close" data-action="close" aria-label="${t("Close dialog", "닫기")}">${icon("close")}</button>${content}`;
  modal.setAttribute("aria-labelledby", "modal-title");
  if (!modal.open) modal.showModal();
  document.body.classList.add("modal-open");
}
function closeModal() {
  modal.close();
  document.body.classList.remove("modal-open");
  if (modalTrigger?.isConnected) modalTrigger.focus();
}
function showGallery(index, focusedAction) {
  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  const label = t(...galleryLabels[galleryIndex]);
  openModal(
    `<div class="lightbox-content"><h2 id="modal-title" class="sr-only">${label}</h2>${image(galleryImages[galleryIndex], label, "lightbox-image", true)}<div class="lightbox-controls"><span aria-live="polite">0${galleryIndex + 1} / 04 · ${label}</span><div><button data-action="gallery-prev" aria-label="${t("Previous photo", "이전 사진")}">${icon("back")}</button><button data-action="gallery-next" aria-label="${t("Next photo", "다음 사진")}">${icon("arrow")}</button></div></div></div>`,
    "lightbox",
  );
  if (focusedAction) $(`[data-action="${focusedAction}"]`, modal)?.focus();
}

document.addEventListener("click", (event) => {
  const bookingLink = event.target.closest("a[data-booking-handoff]");
  if (bookingLink) {
    trackBookingHandoff(bookingLink, { pathname: context.path, language });
  }
  if (event.target.closest("#mobile-nav a")) closeMenu();
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "close") closeModal();
  if (action === "menu") {
    const nav = $("#mobile-nav");
    nav.hidden = !nav.hidden;
    button.setAttribute("aria-expanded", String(!nav.hidden));
    button.setAttribute(
      "aria-label",
      t(
        nav.hidden ? "Open menu" : "Close menu",
        nav.hidden ? "메뉴 열기" : "메뉴 닫기",
      ),
    );
    button.innerHTML = icon(nav.hidden ? "menu" : "close");
    document.body.classList.toggle("menu-open", !nav.hidden);
  }
  if (action === "language") {
    language = language === "en" ? "ko" : "en";
    try {
      localStorage.setItem("pipe-language", language);
    } catch {
      // Preference persistence is optional.
    }
    render();
    $(".language-button").focus();
  }
  if (action === "branch-filter" || action === "room-filter") {
    if (action === "branch-filter") locationFilter = id;
    else roomFilter = id;
    const scrollY = window.scrollY;
    render();
    window.scrollTo({ top: scrollY, behavior: "instant" });
    $(`[data-action="${action}"][data-id="${id}"]`)?.focus({
      preventScroll: true,
    });
  }
  if (action === "gallery") showGallery(Number(button.dataset.index));
  if (action === "gallery-prev") showGallery(galleryIndex - 1, action);
  if (action === "gallery-next") showGallery(galleryIndex + 1, action);
  if (action === "legal") {
    const privacy = id === "privacy";
    openModal(
      `<div class="modal-content"><p class="eyebrow">STAGING PREVIEW</p><h2 id="modal-title">${privacy ? t("YOUR PRIVACY.", "개인정보 안내") : t("GOOD TO KNOW.", "프리뷰 안내")}</h2><p>${privacy ? t("This preview does not accept reservation, payment or newsletter submissions. Only your language preference is saved in this browser. Fonts load from Google Fonts and the hosting provider may retain access logs. Booking links lead to the official booking page, where its own privacy notice and terms apply.", "이 프리뷰에서는 예약, 결제 또는 뉴스레터 정보를 입력받지 않습니다. 브라우저에는 언어 설정만 저장합니다. 서체는 Google Fonts에서 로드되며 호스팅 업체는 접속 로그를 보관할 수 있습니다. 공식 예약 페이지로 이동하면 해당 페이지의 개인정보 안내와 이용 약관이 적용됩니다.") : t("This staging preview introduces PIPE locations and room concepts. Photos, specifications and facilities are illustrative and await operator confirmation. Check current rates, availability and booking conditions on the official booking page.", "PIPE 지점과 객실 콘셉트를 소개하는 스테이징 프리뷰입니다. 사진, 제원과 시설은 예시이며 운영자 확인이 필요합니다. 현재 요금, 예약 가능 여부와 이용 조건은 공식 예약 페이지에서 확인해 주세요.")}</p><button class="button" data-action="close">${t("GOT IT", "확인")} ${icon("check")}</button></div>`,
    );
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open"))
    closeMenu(true);
});
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      closeModal();
  }
});
modal.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeModal();
});
modal.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    const controls = [
      ...modal.querySelectorAll("button, a[href], [tabindex='0']"),
    ];
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if (
    modal.classList.contains("lightbox") &&
    ["ArrowLeft", "ArrowRight"].includes(event.key)
  ) {
    event.preventDefault();
    showGallery(
      galleryIndex + (event.key === "ArrowLeft" ? -1 : 1),
      event.key === "ArrowLeft" ? "gallery-prev" : "gallery-next",
    );
  }
});
render();
setInterval(updateTime, 60000);
