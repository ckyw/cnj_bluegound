import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { routes } from "../src/catalogue.js";
import { renderDocument } from "./render.mjs";

const root = resolve(process.argv[2] || "src");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".otf": "font/otf",
};
const routeSet = new Set(routes);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const path = decodeURIComponent(url.pathname).replace(/\/$/, "") || "/";
    let file = resolve(root, "." + path);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (routeSet.has(path) && root === resolve("src")) {
      const template = await readFile(resolve("src/index.html"), "utf8");
      res.writeHead(200, {
        "Content-Type": types[".html"],
        "Cache-Control": "no-cache",
      });
      res.end(renderDocument(template, { pathname: path, search: url.search }));
      return;
    }
    if (routeSet.has(path)) file = resolve(root, `.${path}`, "index.html");
    else if ((await stat(file)).isDirectory())
      file = resolve(file, "index.html");
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      renderDocument(await readFile(resolve("src/index.html"), "utf8"), {
        status: 404,
      }),
    );
  }
}).listen(port, "0.0.0.0", () =>
  console.log(`PIPE Hotel → http://localhost:${port}`),
);
