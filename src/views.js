import { branches, roomTypes, pillars } from "./data.js";
import {
  bookingConfig,
  bookingCopy,
  resolveBookingDestination,
} from "./booking.js";
import { pageContext, catalogueUrl, catalogueEntries } from "./catalogue.js";
import { escape, image, icon } from "./ui.js";

export function renderPage({
  pathname = "/",
  search = "",
  language = "en",
  locationFilter = "all",
  roomFilter = "all",
  status = 200,
} = {}) {
  const { page, room, branch, branchId } = pageContext(
    pathname,
    search,
    status,
  );
  const t = (en, ko) => (language === "ko" ? ko : en);
  const copy = bookingCopy[language] || bookingCopy.en;
  const filter = locationFilter;
  const url = (route, overrides = {}) => catalogueUrl(route, overrides.branch);
  const galleryImages = [
    room?.image || "standard",
    "bathroom",
    "workspace",
    "amenities",
  ];
  const galleryLabels = [
    "Sleeping sanctuary",
    "Private bathroom",
    "A space to focus",
    "Considered details",
  ];
  const previewNote = t(
    "Staging preview: photos, room specifications and facilities are illustrative and await operator confirmation.",
    "스테이징 프리뷰: 사진, 객실 제원과 시설은 예시이며 운영자 확인이 필요합니다.",
  );
  function bookingLink(
    position,
    label,
    { branchId, roomId, className = "button", wrapperClass = "" } = {},
  ) {
    const destination = resolveBookingDestination({
      branchId,
      roomId,
      language,
    });
    const note =
      copy.languageNote && !bookingConfig.languageBookingUrls[language]
        ? copy.languageNote
        : "";
    return `<span class="booking-action ${wrapperClass}"><a class="${escape(className)}" href="${escape(destination.url)}" data-booking-handoff data-booking-position="${escape(position)}" data-branch-key="${escape(branchId || "")}" data-room-key="${escape(roomId || "")}" data-destination-type="${destination.type}">${escape(label)} ${icon("arrow")}</a>${note ? `<small class="booking-language-note">${note}</small>` : ""}</span>`;
  }
  function bookingGuidance(context) {
    return resolveBookingDestination(context).type === "default"
      ? copy.guidance
      : copy.mappedGuidance;
  }
  function sectionTitle(eyebrow, title, right = "") {
    return `<div class="section-heading"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${right}</div>`;
  }
  function header() {
    return `<header class="site-header"><div class="header-main container"><a class="brand" href="/" aria-label="PIPE Hotel home"><img class="brand-wordmark" src="/assets/pipe-logo.svg" width="76" height="34" alt="PIPE"><span class="brand-descriptor">HOTEL<br>SEOUL, KR</span></a><nav class="desktop-nav" aria-label="${t("Main navigation", "주 메뉴")}"><a class="${page === "locations" ? "active" : ""}" href="/locations">${t("LOCATIONS", "지점 안내")}</a><a class="${page === "rooms" || page === "detail" ? "active" : ""}" href="/rooms">${t("ROOMS & SPACES", "객실과 공간")}</a><a href="/#about">${t("OUR STORY", "브랜드 소개")}</a><a href="/#faq">${t("GOOD TO KNOW", "이용 안내")}</a></nav><div class="header-tools"><button class="text-button language-button" data-action="language" aria-label="${t("Switch to Korean", "Switch to English")}">${icon("globe")} ${language.toUpperCase()}</button>${bookingLink("header", copy.book, { wrapperClass: "header-booking-action", className: "button small" })}<button class="menu-toggle" data-action="menu" aria-label="${t("Open menu", "메뉴 열기")}" aria-expanded="false" aria-controls="mobile-nav">${icon("menu")}</button></div></div><nav id="mobile-nav" class="mobile-nav" aria-label="${t("Mobile navigation", "모바일 메뉴")}" hidden><a href="/locations">${t("LOCATIONS", "지점 안내")}</a><a href="/rooms">${t("ROOMS & SPACES", "객실과 공간")}</a><a href="/#about">${t("OUR STORY", "브랜드 소개")}</a><a href="/#faq">${t("GOOD TO KNOW", "이용 안내")}</a>${bookingLink("mobile-menu", copy.book)}</nav></header>`;
  }
  function bookingBar() {
    return `<div class="hero-actions">${bookingLink("hero", copy.book, { wrapperClass: "hero-booking-action", className: "button light" })}<a class="editorial-link hero-locations-link" href="#locations">${t("EXPLORE OUR LOCATIONS", "지점 둘러보기")} ${icon("arrow")}</a></div>`;
  }
  function branchCard(b) {
    return `<article class="branch-card"><a class="branch-image image-hover" href="${url("/rooms", { branch: b.id })}">${image(b.image, `${b.name} interior concept`)}<span class="photo-tag">${b.number} / ${b.tag}</span><h3>${b.name === "PIPE Stay Yongsan" ? "PIPE STAY" : b.name}</h3></a><div class="branch-info"><div class="card-meta"><span>${b.district}, SEOUL</span></div><h3>${b.name === "PIPE Stay Yongsan" ? "PIPE STAY YONGSAN" : `PIPE ${b.name.toUpperCase()}`}</h3><p>${language === "ko" ? b.ko : b.text}</p><a class="editorial-link" href="${url("/rooms", { branch: b.id })}">[ ${t("EXPLORE THIS STAY", "지점 자세히 보기")} ] ${icon("arrow")}</a></div></article>`;
  }
  function directBookingSection() {
    return `<section class="section container" id="booking">${sectionTitle(t("YOUR NEXT STAY, ONE STEP CLOSER", "다음 여행을 위한 한 걸음"), t("A PLACE. A PLAN. YOUR PIPE.", "공간을 만나고, 여행을 계획하세요."))}<div class="booking-feature"><div><p class="eyebrow">${t("THE OFFICIAL BOOKING PAGE", "공식 예약 페이지")}</p><h3>${t("FIND YOUR OWN RHYTHM.", "나만의 여행 리듬을 찾아보세요.")}</h3><p>${copy.guidance}</p></div><div>${bookingLink("home-booking", copy.book)}<a class="editorial-link" href="/rooms">[ ${t("EXPLORE ROOMS & SPACES", "객실과 공간 살펴보기")} ] ${icon("arrow")}</a></div></div></section>`;
  }
  function pillarsSection() {
    return `<section class="section container">${sectionTitle(t("SMALL DETAILS. A BIG DIFFERENCE.", "작은 디테일이 만드는 큰 차이"), "THE PIPE WAY", `<p class="section-note">${t("Not more things. More meaning.<br>Hospitality built around what matters.", "많은 것보다 의미 있는 것.<br>꼭 필요한 것에 집중한 환대.")}</p>`)}<div class="pillars-grid">${pillars.map((p, i) => `<article class="pillar"><div class="pillar-number">0${i + 1}${icon(p[0])}</div><h3>${language === "ko" ? p[3] : p[1]}</h3><p>${language === "ko" ? p[4] : p[2]}</p></article>`).join("")}</div></section>`;
  }

  function mapArt() {
    return `<div class="map-art" aria-label="Illustrated map showing four Seoul neighborhoods"><svg viewBox="0 0 700 460" role="img" aria-label="Stylized Seoul neighborhood map, not to scale"><defs><pattern id="blocks" width="58" height="54" patternTransform="rotate(-18)" patternUnits="userSpaceOnUse"><rect width="58" height="54" fill="#ecece7"/><rect x="5" y="5" width="48" height="44" fill="#e2e3dc"/><path d="M26 5v44M5 27h48" stroke="#ecece7" stroke-width="3"/></pattern></defs><rect width="700" height="460" fill="url(#blocks)"/><path d="M-20 343C170 200 170 410 330 330S590 240 730 290" stroke="#becbd0" stroke-width="62" fill="none"/><path d="M0 180 700 100M80 0 590 460M0 410 700 10M240 0 380 460" stroke="#fafaf6" stroke-width="10"/><path d="M105 200 308 140 415 167 460 276 330 332 105 200" stroke="#919b89" stroke-width="3" stroke-dasharray="7 5" fill="none"/><text x="310" y="250" fill="#8e9290" font-size="40" font-family="Oswald, sans-serif" letter-spacing="8">SEOUL</text><text x="370" y="350" fill="#6e8288" font-size="11" font-family="sans-serif" letter-spacing="4">HAN RIVER</text>${[
      [105, 200, "03", "YEONNAM"],
      [308, 140, "01", "MYEONGDONG"],
      [485, 167, "02", "DONGDAEMUN"],
      [330, 332, "04", "YONGSAN"],
    ]
      .map(
        ([x, y, n, name]) =>
          `<g transform="translate(${x},${y})"><circle r="15" fill="#171717" stroke="#fff" stroke-width="3"/><text text-anchor="middle" y="4" fill="white" font-size="10" font-family="sans-serif">${n}</text><rect x="-59" y="22" width="118" height="24" fill="#fff"/><text text-anchor="middle" y="38" fill="#171717" font-size="10" font-family="sans-serif" letter-spacing="1">${name}</text></g>`,
      )
      .join(
        "",
      )}</svg><span class="map-caption">${t("A NEIGHBORHOOD OVERVIEW · NOT TO SCALE", "동네 안내용 일러스트 · 실제 축척과 다름")}</span></div>`;
  }
  function faqSection() {
    const questions = [
      [t("How do I book a stay?", "숙박은 어떻게 예약하나요?"), copy.guidance],
      [
        t(
          "Where can I check rates and availability?",
          "요금과 예약 가능 여부는 어디에서 확인하나요?",
        ),
        t(
          "Choose your location, dates and party size on the official booking page to check current rates and availability.",
          "공식 예약 페이지에서 지점, 날짜, 인원을 선택해 현재 요금과 예약 가능 여부를 확인해 주세요.",
        ),
      ],
      [
        t(
          "Where can I find check-in and cancellation conditions?",
          "체크인과 취소 조건은 어디에서 확인하나요?",
        ),
        t(
          "Review the conditions shown for your chosen stay on the official booking page before completing a reservation.",
          "예약을 완료하기 전에 공식 예약 페이지에서 선택하신 숙박의 이용 조건을 확인해 주세요.",
        ),
      ],
      [
        t(
          "What does this preview show?",
          "이 프리뷰에서는 무엇을 볼 수 있나요?",
        ),
        t(
          "This staging preview introduces the brand, neighborhoods and room concepts. Photos, room specifications and facilities are illustrative and await operator confirmation. Reservations continue on the official booking page.",
          "브랜드, 동네, 객실 콘셉트를 소개하는 스테이징 프리뷰입니다. 사진, 객실 제원과 시설은 예시이며 운영자 확인이 필요합니다. 예약은 공식 예약 페이지에서 이어집니다.",
        ),
      ],
    ];
    return `<section class="section container faq-section" id="faq"><div><p class="eyebrow">${t("BEFORE YOU UNPACK", "짐을 풀기 전에")}</p><h2>GOOD TO KNOW.</h2><p class="muted">${t("A few things to make your stay simpler.", "더 편안한 숙박을 위한 안내.")}</p></div><div class="faq-list">${questions.map(([q, a]) => `<details><summary>${q}<span class="faq-icon">+</span></summary><p>${a}</p></details>`).join("")}</div></section>`;
  }
  function home() {
    return `<section class="hero">${image("hero", "Warm minimalist bedroom with raw concrete walls and soft natural light", "hero-photo", true)}<div class="hero-overlay"></div><div class="hero-top container"><span class="eyebrow">SEOUL, SOUTH KOREA</span><span class="eyebrow">37.5665° N / 126.9780° E</span></div><div class="hero-copy container"><p class="eyebrow">${t("CONSIDERED SPACES. UNEXPECTED CONNECTIONS.", "세심한 공간, 뜻밖의 연결.")}</p><h1>WELCOME<br class="mobile-break"> TO PIPE<span class="hero-period">.</span></h1><p class="hero-description">${t("Your own little corner of a city that never stands still.<br>Four neighborhoods. One considered way to stay.", "멈추지 않는 도시 속 나만의 작은 공간.<br>네 개의 동네, 하나의 세심한 숙박 경험.")}</p></div><div class="hero-bottom container">${bookingBar()}</div><span class="hero-side">STAY CURIOUS. STAY PIPE.</span></section><section class="manifesto container"><p class="eyebrow">[ THE PIPE COLLECTIVE ]</p><h2>${t('LESS ORNAMENT.<br>MORE <span class="outline-text">SUBSTANCE.</span>', '덜어낸 장식.<br>더 깊어진 <span class="outline-text">경험.</span>')}</h2><p>${t("We believe a good stay is about what you take away, not what surrounds you. Honest spaces, local connections, and the freedom to experience Seoul on your own terms.", "좋은 숙박은 주변을 채우는 것이 아닌, 가져갈 경험에 있습니다. 정직한 공간, 동네와의 연결, 나만의 방식으로 서울을 경험할 자유.")}</p><span class="manifesto-rule"></span></section><section class="section container" id="locations">${sectionTitle(t("FOUR NEIGHBORHOODS. ENDLESS POSSIBILITIES.", "네 개의 동네, 무한한 가능성"), "CHOOSE YOUR SEOUL", `<a class="editorial-link" href="${url("/locations")}">[ ${t("ALL LOCATIONS", "모든 지점")} ] ${icon("arrow")}</a>`)}<div class="branches-grid">${branches.map(branchCard).join("")}</div></section>${directBookingSection()}${pillarsSection()}<section class="newsletter brochure-banner"><div class="container newsletter-inner"><div><p class="eyebrow">LETTERS FROM SEOUL</p><h2>STAY CURIOUS.</h2><p>${t("Four neighborhoods. Countless small discoveries.<br>Find a different way into Seoul.", "네 개의 동네, 무수한 작은 발견.<br>나만의 방식으로 서울을 만나세요.")}</p></div><a class="button light" href="/locations">${t("EXPLORE OUR LOCATIONS", "지점 둘러보기")} ${icon("arrow")}</a></div></section><section class="section container about-section" id="about"><div><p class="eyebrow">ROOTED IN SEOUL. OPEN TO THE WORLD.</p><h2>BUILT FOR<br>THE <span class="outline-text">CURIOUS.</span></h2><p class="body-large">${t("A room is just the beginning.", "객실은 시작일 뿐입니다.")}</p><p class="muted">${t("We’re a collection of considered urban stays for people who look a little closer. From the old alleys of Jongno to the creative corners of Yeonnam, each PIPE address is a different way into the city.", "우리는 조금 더 깊이 들여다보는 여행자를 위한 도시의 숙박 공간입니다. 종로의 오래된 골목부터 연남의 창의적인 거리까지, 각각의 PIPE는 도시로 들어가는 새로운 방법입니다.")}</p><a class="editorial-link" href="${url("/locations")}">[ ${t("MEET OUR NEIGHBORHOODS", "우리 동네 만나보기")} ] ${icon("arrow")}</a></div>${mapArt()}</section>${faqSection()}${cta()}`;
  }
  function cta() {
    return `<section class="cta"><div class="container"><div><p class="eyebrow">YOUR NEXT CHAPTER</p><h2>SEOUL IS CALLING.</h2><p>${t("A new neighborhood. A different perspective. A place to call yours.", "새로운 동네, 다른 시선, 나만의 공간.")}</p></div>${bookingLink("page-end", copy.book, { className: "button light" })}</div></section>`;
  }
  function locationsPage() {
    return `<section class="page-heading container"><p class="eyebrow">THE PIPE DIRECTORY / SEOUL</p><div class="page-heading-row"><h1>FOUR WAYS<br>INTO <span class="outline-text">SEOUL.</span></h1><p>${t("One city. So many ways to belong.<br>Find the neighborhood that feels like you.", "하나의 도시, 서로 다른 매력.<br>나와 닮은 동네를 찾아보세요.")}</p></div><div class="filter-tabs" aria-label="${t("Filter locations", "지점 필터")}"><button class="filter-tab active" data-action="branch-filter" data-id="all" aria-pressed="true">[ ${t("ALL NEIGHBORHOODS", "모든 동네")} ]</button>${branches.map((b) => `<button class="filter-tab" data-action="branch-filter" data-id="${b.id}" aria-pressed="false">${b.number} / ${b.name}</button>`).join("")}</div></section><div id="location-list" class="location-list container">${locationRows()}</div>${pillarsSection()}<section class="section container">${sectionTitle("GO BEYOND THE LOBBY", "THE LOCAL EDIT", `<span class="section-note">${t("A few corners worth getting lost in.", "길을 잃어도 좋은 동네의 순간들.")}</span>`)}<div class="local-grid">${[
      [
        "tea",
        "SLOW MORNINGS",
        "TEA, TIME & TRADITION",
        "Myeongdong / Insadong",
        "Find a quiet teahouse, take the long way back.",
      ],
      [
        "vinyl",
        "LISTEN CLOSELY",
        "A DIFFERENT KIND OF NIGHT",
        "Yeonnam / Hongdae",
        "Independent records, small bars and your next favorite song.",
      ],
      [
        "market",
        "FOLLOW YOUR APPETITE",
        "AFTER-DARK DISCOVERIES",
        "Dongdaemun / Jung-gu",
        "Steam, street food and a table full of new stories.",
      ],
    ]
      .map(
        ([img, ey, title, area, desc]) =>
          `<article class="local-card">${image(img, title)}<p class="eyebrow">${ey}</p><h3>${title}</h3><p>${desc}</p><span class="local-area">${icon("pin")} ${area}</span></article>`,
      )
      .join(
        "",
      )}</div></section><section class="section container">${sectionTitle("GET YOUR BEARINGS", "A CITY, CONNECTED.")}<div class="location-map">${mapArt()}<div class="map-directory">${branches.map((b) => `<a href="${url("/rooms", { branch: b.id })}"><span class="eyebrow">${b.number} / ${b.district}</span><strong>PIPE ${b.name === "PIPE Stay Yongsan" ? "Stay Yongsan" : b.name}</strong><span>${b.station}</span>${icon("diagonal")}</a>`).join("")}<a class="editorial-link" href="https://www.google.com/maps/search/Seoul+South+Korea" target="_blank" rel="noopener noreferrer">${t("OPEN SEOUL MAP", "서울 지도 열기")} ${icon("diagonal")}</a></div></div></section>${cta()}`;
  }
  function locationRows() {
    return branches
      .filter((b) => filter === "all" || b.id === filter)
      .map(
        (b) =>
          `<article class="location-row"><a class="location-photo image-hover" href="${url("/rooms", { branch: b.id })}">${image(b.image, `${b.name} interiors`)}<span class="photo-tag">${b.tag} / ${b.number}</span><span class="location-photo-caption">${b.district}, Seoul <span>${b.walk}</span></span></a><div class="location-copy"><div class="card-meta"><span>${b.label}</span></div><h2>${b.title}</h2><p>${language === "ko" ? b.ko : b.text}</p><dl class="location-facts"><div><dt>${t("NEIGHBORHOOD", "동네")}</dt><dd>${b.district}, Seoul</dd></div><div><dt>${t("THE MOOD", "분위기")}</dt><dd>${b.mood}</dd></div><div><dt>${t("GETTING HERE", "교통")}</dt><dd>${b.station}</dd></div><div><dt>${t("GOOD TO HAVE", "편의시설")}</dt><dd>${b.amenities}</dd></div></dl><a class="button" href="${url("/rooms", { branch: b.id })}">${t("EXPLORE THIS STAY", "지점 자세히 보기")} ${icon("arrow")}</a></div></article>`,
      )
      .join("");
  }
  function inventory() {
    return catalogueEntries(branchId, roomFilter);
  }
  function roomCard({ b, r }) {
    return `<article class="room-card"><a class="room-card-image image-hover" href="${url(`/rooms/${r.id}`, { branch: b.id })}">${image(b.id === "yongsan" ? "yongsan" : r.image, `${r.name} interior concept at ${b.name}`)}<span class="photo-tag">${b.name} / ${b.district}</span><span class="room-image-link">${icon("diagonal")}</span></a><div class="room-card-copy"><p class="eyebrow">PIPE ${b.name === "PIPE Stay Yongsan" ? "STAY YONGSAN" : b.name.toUpperCase()}</p><h3><a href="${url(`/rooms/${r.id}`, { branch: b.id })}">${language === "ko" ? r.ko : r.name}</a></h3><p class="room-meta">${r.area} m² <span>·</span> ${r.bed} <span>·</span> ${t(`Up to ${r.capacity} guests`, `${r.capacity}인까지`)}</p><div class="room-card-bottom"><a class="button small" href="${url(`/rooms/${r.id}`, { branch: b.id })}">${t("VIEW ROOM", "객실 보기")} ${icon("arrow")}</a></div></div></article>`;
  }
  function roomResults() {
    const rooms = inventory();
    return `<div class="results-count" aria-live="polite"><span>${rooms.length} ${t("ROOM & SPACE CONCEPTS", "개의 객실·공간 소개")}</span><span>${t("A catalogue to explore", "객실 소개 카탈로그")}</span></div>${rooms.length ? `<div class="rooms-grid">${rooms.map(roomCard).join("")}</div>` : `<div class="empty-state">${icon("bed")}<h2>${t("A DIFFERENT KIND OF SPACE.", "다른 공간도 만나보세요.")}</h2><p>${t("This room type is not included in this location’s catalogue. Explore all room types or choose another location.", "이 지점의 소개에는 해당 객실 유형이 포함되어 있지 않습니다. 모든 객실 유형이나 다른 지점을 둘러보세요.")}</p><button class="button" data-action="room-filter" data-id="all">${t("VIEW ALL ROOM TYPES", "모든 객실 유형 보기")}</button></div>`}`;
  }
  function roomsPage() {
    return `<section class="page-heading container"><p class="eyebrow">${branch ? `PIPE ${branch.name.toUpperCase()} / ${branch.district.toUpperCase()}` : "THE PIPE COLLECTION / SEOUL"}</p><div class="page-heading-row"><h1>${branch ? `${branch.name === "PIPE Stay Yongsan" ? "PIPE STAY" : branch.name.toUpperCase()}<br><span class="outline-text">${t("YOUR PIPE.", "나만의 PIPE.")}</span>` : 'MAKE ROOM<br>FOR <span class="outline-text">SEOUL.</span>'}</h1><p>${branch ? (language === "ko" ? branch.ko : branch.text) : t("A place to pause.<br>A good night’s sleep. A new day to explore.", "잠시 쉬어가는 공간.<br>깊은 잠과 새로운 하루의 시작.")}</p></div><div class="catalogue-intro"><div><p class="eyebrow">${t("EXPLORE ROOMS & SPACES", "객실과 공간 살펴보기")}</p>${branch ? `<p>${branch.amenities}</p><p class="muted">${branch.station}</p>` : `<p>${t("Find your neighborhood, then take a closer look.", "머물 동네를 고르고 공간을 자세히 살펴보세요.")}</p>`}<p class="booking-guidance">${bookingGuidance({ branchId: branch?.id })}</p></div>${bookingLink("location-detail", copy.availability, { branchId: branch?.id })}</div><nav class="catalogue-locations" aria-label="${t("Browse by location", "지점별 둘러보기")}"><a class="filter-tab ${branchId === "all" ? "active" : ""}" href="/rooms" ${branchId === "all" ? 'aria-current="page"' : ""}>${t("ALL LOCATIONS", "모든 지점")}</a>${branches.map((b) => `<a class="filter-tab ${branchId === b.id ? "active" : ""}" href="${url("/rooms", { branch: b.id })}" ${branchId === b.id ? 'aria-current="page"' : ""}>${b.name}</a>`).join("")}</nav><div class="room-filter-row"><div class="filter-tabs" aria-label="${t("Room types", "객실 유형")}">${[["all", t("ALL SPACES", "모든 객실")], ...roomTypes.map((r) => [r.id, language === "ko" ? r.ko : r.name])].map(([id, name]) => `<button class="filter-tab ${roomFilter === id ? "active" : ""}" data-action="room-filter" data-id="${id}" aria-pressed="${roomFilter === id}">${name}</button>`).join("")}</div></div><p class="content-preview-note">${previewNote}</p></section><section class="container results-section" id="room-results">${roomResults()}</section>${cta()}`;
  }

  function bookingPanel() {
    return `<aside class="booking-panel"><p class="eyebrow">${t("CONTINUE ON OUR OFFICIAL BOOKING PAGE", "공식 예약 페이지에서 이어가기")}</p><h2>${t("YOUR NEXT<br>SEOUL STORY.", "다음 서울 여행을<br>계획해 보세요.")}</h2><p class="booking-guidance">${bookingGuidance({ branchId: branch.id, roomId: room.id })}</p>${bookingLink("room-detail", copy.room, { branchId: branch.id, roomId: room.id, className: "button full" })}<p class="booking-panel-note">${t("Dates, guests, rates and payment are handled on our official booking page.", "날짜와 인원 선택, 요금 확인과 결제는 공식 예약 페이지에서 진행합니다.")}</p></aside>`;
  }
  function detailPage() {
    const data = [
      ["wifi", "FAST WI-FI", "Stay connected. Or switch off."],
      ["shower", "PRIVATE BATHROOM", "A fresh start, every day."],
      ["desk", "A SPACE TO FOCUS", "Good light. A proper desk."],
      ["sun", "INDIVIDUAL CLIMATE", "Your room, your perfect temperature."],
      [
        "bed",
        "THOUGHTFUL COMFORT",
        "Quality linens and a considered mattress.",
      ],
      ["key", "KEYLESS ENTRY", "Come and go on your own terms."],
    ];
    return `<div class="breadcrumb container"><a href="${url("/locations")}">${t("LOCATIONS", "지점")}</a><span>/</span><a href="${url("/rooms", { branch: branch.id })}">${branch.name}</a><span>/</span><span>${room.name}</span></div><section class="room-heading container"><p class="eyebrow"><span class="badge">ROOM ${String(roomTypes.indexOf(room) + 1).padStart(2, "0")}</span> ${branch.district.toUpperCase()}, SEOUL</p><div class="room-title-row"><div><h1>${room.name.replace(" ", "<br>")}</h1><p class="room-tagline">${t(room.tagline, room.ko + " — 나만의 서울을 만나는 공간")}</p></div><dl class="room-specs"><div><dt>${t("FLOOR AREA", "객실 면적")}</dt><dd>${room.area} M²</dd></div><div><dt>${t("SLEEP WELL", "침대 구성")}</dt><dd>${room.bed}</dd></div><div><dt>${t("GOOD COMPANY", "최대 인원")}</dt><dd>${room.capacity} ${t("GUESTS", "명")} / ${t("ROOM", "객실")}</dd></div></dl></div><p class="content-preview-note">${previewNote}</p></section><section class="gallery container" aria-label="Room photo gallery"><button class="gallery-main image-hover" data-action="gallery" data-index="0">${image(branch.id === "yongsan" ? "yongsan" : room.image, room.name, "", true)}<span class="photo-tag">01 / SLEEPING SANCTUARY</span><span class="gallery-open">${icon("expand")} ${t("VIEW ALL PHOTOS", "전체 사진 보기")}</span></button><div class="gallery-small">${galleryImages
      .slice(1)
      .map(
        (img, i) =>
          `<button class="image-hover" data-action="gallery" data-index="${i + 1}">${image(img, galleryLabels[i + 1])}<span class="photo-tag">0${i + 2} / ${galleryLabels[i + 1]}</span></button>`,
      )
      .join(
        "",
      )}</div></section><section class="room-content container"><div class="room-details"><article class="detail-block"><p class="eyebrow">CONSIDERED DOWN TO THE LAST DETAIL</p><h2>SIMPLE COMFORT.<br>MORE <span class="outline-text">POSSIBILITY.</span></h2><p class="body-large">${t(`A quiet place to land in the heart of ${branch.name}. Thoughtful proportions, honest materials and everything you need for a good night’s sleep.`, `세심한 비율과 정직한 소재, 깊은 잠을 위한 편안함. ${branch.name} 한가운데에서 만나는 조용한 쉼표.`)}</p><p class="muted">${t("Unpack your bag. Open the curtains. Make a cup of something good. From the natural textures to the light at your desk, every detail is here to make you feel a little more at home.", "짐을 풀고, 커튼을 열고, 좋아하는 차 한 잔을 준비하세요. 자연스러운 질감부터 책상 위의 빛까지, 집처럼 편안한 시간을 위해 준비했습니다.")}</p></article><article class="detail-block"><p class="eyebrow">THE ESSENTIALS, DONE WELL</p><h2>ALL YOU NEED.</h2><div class="amenities-grid">${data.map(([ico, title, desc]) => `<div>${icon(ico)}<h3>${title}</h3><p>${desc}</p></div>`).join("")}</div></article><article class="detail-block"><p class="eyebrow">BEFORE YOUR STAY</p><h2>THE PRACTICAL THINGS.</h2><p class="muted">${t("Check current rates, arrival details and cancellation conditions for your chosen stay on the official booking page before reserving.", "예약 전 공식 예약 페이지에서 선택하신 숙박의 현재 요금, 입실 안내와 취소 조건을 확인해 주세요.")}</p></article><article class="detail-block neighborhood-block"><p class="eyebrow">OUTSIDE YOUR DOOR</p><h2>${branch.name.toUpperCase()}<br>IS YOURS TO EXPLORE.</h2><p>${language === "ko" ? branch.ko : branch.text}</p><div class="neighborhood-station">${icon("pin")} ${branch.station}</div><a class="editorial-link" href="${url("/locations")}">[ ${t("EXPLORE THE NEIGHBORHOOD", "동네 둘러보기")} ] ${icon("arrow")}</a></article></div><div class="booking-sidebar" id="booking-sidebar">${bookingPanel()}</div></section><section class="section container">${sectionTitle("THERE’S MORE THAN ONE WAY TO STAY", "A DIFFERENT KIND OF ROOM.")}<div class="rooms-grid">${(branch.id === "yongsan" ? roomTypes.slice(0, 3) : roomTypes.slice(0, 3).filter((r) => r.id !== room.id)).map((r) => roomCard({ b: branch.id === "yongsan" ? branches[2] : branch, r })).join("")}</div></section>${cta()}`;
  }
  function footer() {
    return `<footer class="site-footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="/"><img class="brand-wordmark" src="/assets/pipe-logo.svg" width="76" height="34" alt="PIPE"><span class="brand-descriptor">HOTEL<br>SEOUL, KR</span></a><p>${t("Considered spaces.<br>Local perspectives.<br>A different way to stay.", "세심한 공간.<br>동네의 시선.<br>새로운 숙박 경험.")}</p><span class="eyebrow">STAY CURIOUS. STAY PIPE.</span></div><div><h3>${t("FIND YOUR SEOUL", "나만의 서울 찾기")}</h3>${branches.map((b) => `<a href="${url("/rooms", { branch: b.id })}">${b.name} ${icon("diagonal")}</a>`).join("")}</div><div><h3>${t("GET TO KNOW US", "PIPE 알아보기")}</h3><a href="/#about">${t("Our story", "브랜드 소개")}</a><a href="/#booking">${t("Official booking", "공식 예약 안내")}</a><a href="/#faq">${t("Good to know", "이용 안내")}</a><a href="mailto:contact@pipecompany.kr">${t("Get in touch", "문의하기")} ${icon("diagonal")}</a></div><div class="footer-note"><h3>${t("A WORK IN PROGRESS", "스테이징 프리뷰 안내")}</h3><p>${previewNote}</p><span class="prototype-badge">STAGING PREVIEW</span></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} THE PIPE HOTEL · STAGING PREVIEW</span><div><button data-action="legal" data-id="privacy">${t("Privacy", "개인정보 안내")}</button><span>/</span><button data-action="legal" data-id="terms">${t("Preview information", "프리뷰 안내")}</button><span class="footer-time">SEOUL, KR <span id="seoul-time"></span></span></div></div></div></footer>`;
  }
  function notFound() {
    return `<section class="not-found container"><p class="eyebrow">404 / A LITTLE OFF THE BEATEN PATH</p><h1>LOST IN<br><span class="outline-text">SEOUL?</span></h1><p>${t("This corner doesn’t exist yet. Let’s find you somewhere good.", "아직 없는 페이지입니다. 새로운 공간을 찾아볼까요?")}</p><a class="button" href="/">${t("BACK TO PIPE", "홈으로 돌아가기")} ${icon("arrow")}</a></section>`;
  }

  const title =
    page === "home"
      ? "The Pipe Hotel — Your Seoul, Your Way"
      : page === "detail"
        ? `${room.name} · ${branch.name} — PIPE Hotel`
        : page === "locations"
          ? "Our Locations — PIPE Hotel"
          : page === "rooms"
            ? "Rooms & Spaces — PIPE Hotel"
            : "Page Not Found — PIPE Hotel";
  const markup =
    header() +
    `<main id="main" tabindex="-1">${{ home, locations: locationsPage, rooms: roomsPage, detail: detailPage, 404: notFound }[page]()}</main>` +
    footer() +
    `<div class="mobile-booking">${bookingLink("mobile-bottom", copy.mobile, { branchId: page === "detail" || page === "rooms" ? branch?.id : undefined, roomId: page === "detail" ? room.id : undefined, className: "button full" })}</div>`;
  return { markup, title };
}
