import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const base = path.resolve("out");
function readAliases() {
  return fs.readFileSync(path.join(base, "_redirects"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim().split(/\s+/));
}
export function server() {
  return http.createServer((req, res) => {
    let url, p;
    try {
      url = new URL(req.url, "http://localhost");
      p = decodeURIComponent(url.pathname);
      if (/[\x00-\x1f]/.test(p)) throw Error();
    } catch {
      res.writeHead(400);
      res.end();
      return;
    }
    if (!fs.existsSync(path.join(base, "404.html")) ||
        !fs.existsSync(path.join(base, "_redirects"))) {
      res.writeHead(503, { "Retry-After": "5" });
      res.end("Rebuilding the preview. Please refresh in a few seconds.");
      return;
    }
    const rule = readAliases().find(
      ([k]) => k === p || (k.endsWith("*") && p.startsWith(k.slice(0, -1))),
    );
    if (rule || (p.length > 1 && p.endsWith("/"))) {
      res.writeHead(301, {
        Location: rule
          ? rule[1].replace(":splat", p.slice(rule[0].length - 1)) +
            (rule[1].includes("?") ? "" : url.search)
          : p.slice(0, -1) + url.search,
      });
      res.end();
      return;
    }
    let f = path.resolve(base, "." + (p === "/" ? "/index.html" : p));
    if (!f.startsWith(base + path.sep)) {
      res.writeHead(400);
      res.end();
      return;
    }
    if (fs.existsSync(f + ".html")) f += ".html";
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) {
      f = base + "/404.html";
      res.statusCode = 404;
    }
    // Apply Netlify _headers rules so local preview matches production headers.
    try {
      let pattern = null;
      for (const line of fs.readFileSync(path.join(base, "_headers"), "utf8").split("\n")) {
        if (line && !/^\s/.test(line)) pattern = line.trim();
        else if (pattern && line.trim() && (pattern === "/*" || (pattern.endsWith("/*") && p.startsWith(pattern.slice(0, -1))))) {
          const i = line.indexOf(":");
          if (i > 0) res.setHeader(line.slice(0, i).trim(), line.slice(i + 1).trim());
        }
      }
    } catch {}
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".svg": "image/svg+xml",
        ".xml": "application/xml",
        ".webmanifest": "application/manifest+json",
        ".png": "image/png",
        ".webp": "image/webp",
        ".avif": "image/avif",
        ".woff2": "font/woff2",
        ".ico": "image/x-icon",
        ".jpg": "image/jpeg",
      }[path.extname(f)] || "text/plain",
    );
    fs.createReadStream(f).pipe(res);
  });
}
if (process.argv.includes("--start")) server().listen(3100, "127.0.0.1");
