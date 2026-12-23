import sharp from "sharp";
import fs from "node:fs";
import { parseHTML } from "linkedom";
const d = "out/",
  base = "https://bdbillcalculator.netlify.app";
const files = fs
  .readdirSync(d, { recursive: true })
  .filter(
    (p) =>
      p.endsWith(".html") && !/^(404|google.*|_not-found|500)\.html$/.test(p),
  );
fs.mkdirSync("out/share/services", { recursive: true });
fs.mkdirSync("out/share/bn/blog", { recursive: true });
fs.mkdirSync("out/share/blog/page", { recursive: true });
const lastmod = JSON.parse(fs.readFileSync("scripts/lastmod.json", "utf8"));
const articleMeta = Object.fromEntries(
  fs.readFileSync("data/cases.txt", "utf8").trim().split(/\r?\n/).map((line) => {
    const [slug, category] = line.split("|");
    return [slug, category];
  }),
);
const published = JSON.parse(fs.readFileSync("data/original.json", "utf8"));
let urls = "",
  items = [],
  rules = fs.readFileSync("public/_redirects", "utf8");
// v10: inline the small @font-face stylesheet (font CSS only, ~2.3 KiB) to
// remove one render-blocking request (PSI 2026-12-23: 170ms). The main
// stylesheet stays external/cacheable. Only files whose entire content is
// @font-face rules are inlined; anything else is left untouched.
const fontCss = new Map();
for (const css of fs.readdirSync(d + "_next/static/css")) {
  const text = fs.readFileSync(d + "_next/static/css/" + css, "utf8");
  if (text.length < 6000 && /^(@font-face\{[^}]*\})+$/.test(text.trim()))
    fontCss.set("/_next/static/css/" + css, text);
}
for (const file of files) {
  let html = fs.readFileSync(d + file, "utf8");
  for (const [href, text] of fontCss)
    html = html.replace(
      '<link rel="stylesheet" href="' + href + '" data-precedence="next"/>',
      "<style>" + text + "</style>",
    );
  fs.writeFileSync(d + file, html);
  const { document } = parseHTML(html),
    url = document.querySelector("link[rel=canonical]").href;
  if (!url?.startsWith(base)) throw Error(file);
  const path = url.slice(base.length);
  if (path !== "/" && !path.startsWith("/blog/") && !path.startsWith("/bn/blog/")) {
    const words = document.querySelector("h1").textContent.split(" "),
      lines = [""];
    for (const word of words) {
      if (lines.at(-1).length + word.length > 25) lines.push("");
      lines[lines.length - 1] += " " + word;
    }
    const text = lines
      .map(
        (line, i) =>
          '<text x="72" y="' +
          (285 + 90 * i) +
          '" fill="white" font-size="66" font-family="Arial, Nirmala UI" font-weight="bold">' +
          line.replaceAll("&", "&amp;") +
          "</text>",
      )
      .join("");
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102b50"/><circle cx="1140" cy="600" r="290" fill="#164490"/><text x="90" y="122" font-size="42" font-family="Arial" font-weight="bold" fill="#a6ffbc">BD Bill Calculator</text>' +
      text +
      "</svg>";
    await sharp(Buffer.from(svg))
      .jpeg()
      .toFile("out/share" + path + ".jpg");
  }

  if (!path.startsWith("/blog/page/"))
    urls +=
      "<url><loc>" + url + "</loc><lastmod>" + (lastmod[path] || "2026-12-23") + "</lastmod></url>\n";
  rules += "\n" + (path === "/" ? "/index" : path) + ".html " + path + " 301!";
  if (path.startsWith("/blog/") && !path.startsWith("/blog/page/")) {
    const slug = path.slice(6),
      date = published[path.slice(1)]?.date || "2026-12-23",
      pubDate = new Date(date + "T00:00:00+06:00").toUTCString();
    items.push({
      date,
      xml:
        "<item><title><![CDATA[" +
        document.querySelector("h1").textContent +
        "]]></title><link>" +
        url +
        "</link><guid>" +
        url +
        "</guid><description><![CDATA[" +
        document.querySelector("meta[name=description]").content +
        "]]></description><pubDate>" +
        pubDate +
        "</pubDate><author>Sowrav Hasan</author><category>" +
        (articleMeta[slug] || "Electricity guides") +
        "</category></item>",
    });
  }
}
fs.writeFileSync(
  d + "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls +
    "</urlset>",
);
fs.writeFileSync(
  d + "feed.xml",
  '<rss version="2.0"><channel><title>BD Bill Calculator</title><link>' +
    base +
    "/blog</link><description>Household electricity in Bangladesh</description>" +
    items.sort((a, b) => b.date.localeCompare(a.date)).map((x) => x.xml).join("") +
    "</channel></rss>",
);
const variants = rules
  .split(/\r?\n/)
  .filter((l) => l.endsWith(" 301") && !l.includes("*"))
  .map((l) => l.replace(" ", ".html "))
  .join("\n");
fs.writeFileSync(
  d + "_redirects",
  // /Ads.txt stays a NON-forced 301 on purpose: Netlify serves the ads.txt
  // file for both cases (verified identical live 2026-12-22), and forcing it
  // risks a case-insensitive self-redirect loop. Documented exception --
  // see docs/security-headers.md. Do not change to 301!.
  variants + "\n" + rules + "\n/index / 301!\n/Ads.txt /ads.txt 301\n",
);
console.log(files.length, "canonical pages");
