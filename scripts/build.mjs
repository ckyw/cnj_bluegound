import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { routes } from "../src/catalogue.js";
import { renderDocument } from "./render.mjs";

const out = resolve("dist");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp("src", out, { recursive: true });
const html = await readFile("src/index.html", "utf8");
for (const route of routes) {
  const directory = resolve(out, `.${route}`);
  await mkdir(directory, { recursive: true });
  await writeFile(
    resolve(directory, "index.html"),
    renderDocument(html, { pathname: route }),
  );
}
await writeFile(
  resolve(out, "404.html"),
  renderDocument(html, { status: 404 }),
);
console.log("Built 7 routes and a 404 page → dist/");
