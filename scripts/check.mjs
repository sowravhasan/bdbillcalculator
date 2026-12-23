import { parseHTML } from "linkedom";
import fs from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
import { server } from "./server.mjs";
const site = "https://bdbillcalculator.netlify.app";
const s = server().listen(3291, "127.0.0.1");
const get = (p) => fetch("http://127.0.0.1:3291" + p, { redirect: "manual" });
const read = (p) => fs.readFileSync("out/" + p, "utf8");
const paths = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map(
  (m) => m[1].slice(site.length),
);
const legacy = JSON.parse(fs.readFileSync("data/preservation.json", "utf8"));
const inventory = {},
  images = new Set(),
  external = new Set();
try {
  assert.equal(new Set(paths).size, paths.length);
  assert.equal((await get("/absent-verification")).status, 404);
  assert.match(read("robots.txt"), /Allow: \//);
  assert.equal(
    (await get("/ads.txt")).headers.get("content-type"),
    "text/plain",
  );
  assert.equal(
    read("ads.txt").trim(),
    "google.com, pub-1255729468967104, DIRECT, f08c47fec0942fa0",
  );
  assert.ok(paths.filter((p) => p.startsWith("/blog/")).length >= 35);
  for (const p of paths) {
    const response = await get(p);
    assert.equal(response.status, 200, p);
    const { document: d } = parseHTML(await response.text());
    const meta = (k) => d.querySelector('meta[name="' + k + '"]')?.content;
    assert.equal(d.querySelector("link[rel=canonical]").href, site + p);
    assert.equal(d.querySelectorAll("h1").length, 1);
    if (p === "/blog")
      for (const key of [
        "bill-reduction",
        "green-energy",
        "home-efficiency",
        "load-shedding",
      ])
        assert.ok(d.getElementById("category-" + key), key);
    if ((p.startsWith("/blog/") && !p.startsWith("/blog/page/")) || p === "/blog")
      assert.ok(d.getElementById("faq"), p);
    assert.ok(!d.querySelector("main").textContent.includes("\u2014"), "em dash " + p);
    if (p === "/") {
      for (const id of legacy.anchors)
        assert.ok(d.getElementById(id), "Missing legacy anchor " + id);
      assert.match(
        d.title,
        /^Bangladesh Electricity Bill Calculator \d{4} \| Free BD Bill Calculator - BPDB DESCO DPDC$/,
      );
    }
    if (Array.isArray(legacy.routes[p])) {
      const content = [
        d.title,
        meta("description"),
        d.querySelector("main").textContent,
      ]
        .join(" ")
        .toLowerCase();
      for (const topic of legacy.routes[p])
        assert.ok(
          content.includes(topic.toLowerCase()),
          "Missing original topic on " + p + " " + topic,
        );
      assert.ok(meta("keywords"), "Missing legacy keyword metadata on " + p);
      assert.ok(!/noindex/i.test(meta("robots") || ""));
    }
    assert.equal(d.documentElement.lang, p === "/bn" || p.startsWith("/bn/") ? "bn" : "en", p);
    assert.ok(!meta("robots")?.includes("noindex"));
    assert.ok(
      meta("description") &&
        meta("twitter:title") &&
        d.querySelector('meta[property="og:title"]'),
      p,
    );
    images.add(
      d.querySelector('meta[property="og:image"]').content.slice(site.length),
    );
    const schema = JSON.parse(
      d.querySelector('script[type="application/ld+json"]').textContent,
    );
    const links = [...d.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    for (const a of links) {
      assert.ok(a, p);
      if (a.startsWith("#")) assert.ok(d.getElementById(a.slice(1)), p + a);
      if (a.startsWith("/"))
        assert.ok(
          paths.includes(a.split("#")[0]) ||
            a === "/feed.xml" ||
            a === "/ads.txt" ||
            /^\/blog\/page\/[2-5]$/.test(a),
          p + " " + a,
        );
      if (a.startsWith("https:")) external.add(a);
    }
    for (const a of d.querySelectorAll("img")) {
      assert.ok(a.hasAttribute("alt"));
      images.add(a.getAttribute("src"));
    }
    const route = p === "/" ? "/index" : p;
    const r = await get(route + ".html");
    assert.equal(r.status, 301);
    assert.equal(r.headers.get("location"), p);
    inventory[p] = {
      title: d.title,
      description: meta("description"),
      canonical: site + p,
      schema: schema["@graph"].map((x) => x["@type"]),
      links,
      words: d.querySelector("main").textContent.split(/\s+/).length,
    };
  }
  for (const p of legacy.searchConsole)
    assert.ok(Object.hasOwn(legacy.routes, p), p);
  for (const [p, target] of Object.entries(legacy.routes)) {
    if (Array.isArray(target)) {
      assert.ok(paths.includes(p), "Missing original route " + p);
      continue;
    }
    const r = await get(p);
    assert.equal(r.status, 301, p);
    assert.equal(r.headers.get("location"), target, p);
    assert.equal((await get(target)).status, 200, target);
    assert.ok(paths.includes(target.split("?")[0]), target);
  }
  for (const f of ["app/[[...slug]]/page.tsx", "src/components/Calculator.tsx", "src/components/Desk.tsx", "src/components/ServicePages.tsx", "src/components/BelowFold.tsx", "src/lib/content.ts", "src/lib/site.ts", "data/cases.txt", "data/notes.txt"])
    assert.ok(!read("../" + f).includes("\u2014"), "em dash in " + f);
  const feed = read("feed.xml");
  const pubDates = [...feed.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => Date.parse(m[1]));
  assert.equal(pubDates.length, 40);
  assert.ok(pubDates.every((d, i) => i === 0 || pubDates[i - 1] >= d), "RSS not newest first");
  assert.ok(!read("sitemap.xml").includes("/blog/page/"), "pagination in XML sitemap");
  for (const p of ["/blog/page/2", "/blog/page/3", "/blog/page/4", "/blog/page/5", "/bn/blog"]) {
    const r = await get(p);
    assert.equal(r.status, 200, p);
    const { document: d } = parseHTML(await r.text());
    assert.equal(d.querySelector("link[rel=canonical]").href, site + p);
    assert.equal(d.querySelectorAll("h1").length, 1, p);
  }
  console.log(
    "Preservation passed for",
    Object.keys(legacy.routes).length,
    "routes including",
    legacy.searchConsole.length,
    "Search Console URLs and",
    legacy.anchors.length,
    "homepage anchors",
  );
  for (const name of ["title", "description"])
    assert.equal(
      new Set(Object.values(inventory).map((x) => x[name])).size,
      paths.length,
      name,
    );
  for (const filename of fs.readdirSync("out/art"))
    images.add("/art/" + filename);
  for (const path of images) {
    await sharp("out" + path).metadata();
  }
  for (const path of [
    "/bpdb-calculator",
    "/desco-calculator",
    "/dpdc-calculator",
    "/wzpdcl-calculator",
    "/privacy-policy",
    "/terms-of-service",
  ])
    assert.equal((await get(path)).status, 301);
  fs.mkdirSync("qa", { recursive: true });
  fs.writeFileSync("qa/pages.json", JSON.stringify(inventory, null, 2));
  fs.writeFileSync("qa/external.txt", [...external].join("\n"));
  console.log(
    paths.length,
    "canonical pages,",
    images.size,
    "images,",
    external.size,
    "external targets",
  );
} finally {
  s.close();
}
