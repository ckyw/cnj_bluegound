export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export function image(name, alt, cls = "", eager = false) {
  return `<img src="/assets/images/${name}.jpg" alt="${escape(alt)}" class="${cls}" loading="${eager ? "eager" : "lazy"}" ${eager ? 'fetchpriority="high"' : ""} decoding="async">`;
}
// Original brand asset: pipe/logo/pipe_logotype_instagram_2.jpg.
export function brandLogo() {
  return '<span class="brand-logo"><img class="brand-wordmark" src="/assets/pipe-logotype.jpg" width="1333" height="1333" alt="PIPE"></span>';
}
const iconPaths = {
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  diagonal: '<path d="M6 18 18 6M6 6h12v12"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M7 2v6m10-6v6"/>',
  users:
    '<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 4a3 3 0 0 1 0 6m2 4c3 0 4 2 4 5v2"/>',
  bed: '<path d="M3 19v-8h18v8M3 16h18M5 11V5h14v6M12 5v6M3 19v2m18-2v2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2"/>',
  chat: '<path d="M21 4H3v14h5v4l5-4h8Z"/><path d="M7 9h10M7 13h6"/>',
  wifi: '<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-10 4a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  minus: '<path d="M4 12h16"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  shower:
    '<path d="M6 9V5a3 3 0 0 1 6 0v2m-4 3h8l-2-3h-4Zm1 4v2m6-2v2m-3 1v2m-5-1v2m10-2v2"/>',
  desk: '<path d="M3 12h18M5 12v9m14-9v9M7 3h10v6H7zm5 6v3"/>',
  key: '<circle cx="8" cy="9" r="5"/><path d="m11 13 9 9m-4-4 3-3m-6 0 3-3"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  heart: '<path d="M12 21 3 12C-3 4 8-1 12 6c4-7 15-2 9 6Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="m3 5 9 7 9-7"/>',
};
export function icon(name, cls = "") {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${iconPaths[name] || iconPaths.arrow}</svg>`;
}
