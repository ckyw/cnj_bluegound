import { branches, roomTypes } from "./data.js";

export const routes = [
  "/",
  "/locations",
  "/rooms",
  ...roomTypes.map((room) => `/rooms/${room.id}`),
];

export function roomsForBranch(branch) {
  return branch.id === "yongsan" ? [roomTypes[3]] : roomTypes.slice(0, 3);
}

export function pageContext(pathname = "/", search = "", status = 200) {
  const path = pathname.replace(/\/$/, "") || "/";
  const params = new URLSearchParams(search);
  const requestedBranch = branches.find((b) => b.id === params.get("branch"));
  const roomId = path.split("/")[2];
  const room = roomTypes.find((r) => r.id === roomId);
  const detail = routes.includes(path) && Boolean(room);
  const branch = detail
    ? branches.find(
        (b) => b.id === requestedBranch?.id && roomsForBranch(b).includes(room),
      ) || branches.find((b) => roomsForBranch(b).includes(room))
    : requestedBranch;
  const page =
    status === 404 || !routes.includes(path)
      ? "404"
      : path === "/"
        ? "home"
        : path === "/locations"
          ? "locations"
          : path === "/rooms"
            ? "rooms"
            : "detail";
  return { path, page, room, branch, branchId: branch?.id || "all" };
}

// Internal browsing carries only catalogue identity, never old booking inputs.
export function catalogueUrl(route, branchId) {
  return branchId && branches.some((branch) => branch.id === branchId)
    ? `${route}?${new URLSearchParams({ branch: branchId })}`
    : route;
}

export function catalogueEntries(branchId = "all", roomId = "all") {
  return branches
    .filter((branch) => branchId === "all" || branch.id === branchId)
    .flatMap((b) => roomsForBranch(b).map((r) => ({ b, r })))
    .filter(({ r }) => roomId === "all" || r.id === roomId);
}
