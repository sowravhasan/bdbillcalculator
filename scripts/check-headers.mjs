// Local configuration check ONLY -- this does not verify CDN/production
// responses. Verify live headers separately after deploy (docs/security-headers.md).
// Fails (exit 1) on: BOM, absent/conflicting/duplicate headers, a second
// header source (netlify.toml [[headers]] / next.config headers()), weakened
// CSP, broken/duplicate redirects, a forced /Ads.txt rule, a missing or
// gated AdSense script (approval readiness: script must be present), or
// drift in ads.txt / Google verification / publisher ID / privacy wording.
// Usage: node scripts/check-headers.mjs [projectRoot]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  process.argv[2] || path.dirname(fileURLToPath(import.meta.url)),
  process.argv[2] ? "." : "..",
);
const errors = [];
const notes = [];
const fail = (m) => errors.push(m);
const readBuf = (rel) => {
  const p = path.join(root, rel);
  return fs.existsSync(p) ? fs.readFileSync(p) : null;
};
function readText(rel, required = true) {
  const buf = readBuf(rel);
  if (!buf) {
    if (required) fail(`missing file: ${rel}`);
    return null;
  }
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf)
    fail(`${rel}: starts with a UTF-8 BOM (must be BOM-free)`);
  const text = buf.toString("utf8").replace(/^\uFEFF/, "");
  if (text.includes("\r\n")) notes.push(`${rel}: CRLF line endings (LF preferred)`);
  return text;
}

// --- 1. public/_headers: the single source of truth -------------------------
function parseHeaders(text, rel) {
  const blocks = new Map(); // pattern -> Map(lowerHeader -> value)
  let pattern = null;
  for (const [i, line] of text.split("\n").entries()) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      pattern = line.trim();
      if (blocks.has(pattern)) fail(`${rel}:${i + 1}: duplicate block for ${pattern}`);
      else blocks.set(pattern, new Map());
      continue;
    }
    if (!pattern) return fail(`${rel}:${i + 1}: header before any path pattern`);
    const idx = line.indexOf(":");
    if (idx < 1) return fail(`${rel}:${i + 1}: malformed header line`);
    const name = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (!value) fail(`${rel}:${i + 1}: empty value for ${name}`);
    if (blocks.get(pattern).has(name))
      fail(`${rel}:${i + 1}: duplicate/conflicting ${name} under ${pattern}`);
    blocks.get(pattern).set(name, value);
  }
  return blocks;
}

const headersText = readText("public/_headers");
let blocks = new Map();
if (headersText) {
  blocks = parseHeaders(headersText, "public/_headers");
  const all = blocks.get("/*");
  if (!all) fail("public/_headers: no /* block");
  else {
    const exact = {
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "geolocation=(), camera=(), microphone=()",
    };
    for (const [name, want] of Object.entries(exact)) {
      if (!all.has(name)) fail(`public/_headers /*: missing ${name}`);
      else if (all.get(name) !== want)
        fail(`public/_headers /*: ${name} is "${all.get(name)}", want "${want}"`);
    }
    const hsts = all.get("strict-transport-security") || "";
    const maxAge = Number(/max-age=(\d+)/.exec(hsts)?.[1] || 0);
    if (!hsts) fail("public/_headers /*: missing strict-transport-security");
    else if (maxAge < 31536000 || !/includeSubDomains/i.test(hsts))
      fail(`public/_headers /*: HSTS too weak: "${hsts}"`);

    const csp = all.get("content-security-policy");
    if (!csp) fail("public/_headers /*: missing content-security-policy");
    else {
      const directives = new Map();
      for (const part of csp.split(";").map((s) => s.trim()).filter(Boolean)) {
        const [name, ...tokens] = part.split(/\s+/);
        if (directives.has(name)) fail(`CSP: duplicate directive ${name}`);
        directives.set(name, tokens);
        if (tokens.includes("*") || tokens.includes("https:") || tokens.includes("http:"))
          fail(`CSP ${name}: over-broad source in "${part}"`);
      }
      const need = (dir, tokens, exactOnly = false) => {
        const got = directives.get(dir);
        if (!got) return fail(`CSP: missing ${dir}`);
        for (const t of tokens)
          if (!got.includes(t)) fail(`CSP ${dir}: missing ${t} (has: ${got.join(" ")})`);
        if (exactOnly && got.length !== tokens.length)
          fail(`CSP ${dir}: must be exactly "${tokens.join(" ")}" (has: ${got.join(" ")})`);
      };
      need("default-src", ["'self'"], true);
      need("frame-ancestors", ["'none'"], true);
      need("object-src", ["'none'"], true);
      need("base-uri", ["'self'"], true);
      need("form-action", ["'self'"], true);
      // AdSense origins are required: the adsbygoogle.js script loads on
      // home + article pages for Google review / ad serving. 'unsafe-inline'
      // is required by the
      // Next.js static-export inline bootstrap; 'unsafe-eval' is not allowed.
      need("script-src", [
        "'self'",
        "https://*.googlesyndication.com",
        "https://*.googleadservices.com",
        "https://*.doubleclick.net",
        "https://fundingchoicesmessages.google.com",
        "https://*.adtrafficquality.google",
      ]);
      if ((directives.get("script-src") || []).includes("'unsafe-eval'"))
        fail("CSP script-src: 'unsafe-eval' must not be added");
      for (const dir of ["img-src", "connect-src", "frame-src"])
        need(dir, ["https://*.googlesyndication.com"]);
    }
  }
  const cache = blocks.get("/_next/static/*")?.get("cache-control") || "";
  if (!/immutable/.test(cache) || !/max-age=31536000/.test(cache))
    fail("public/_headers: /_next/static/* must keep immutable 1-year Cache-Control");
}

// --- 2. No second header source ---------------------------------------------
const toml = readText("netlify.toml");
if (toml) {
  const active = toml.split("\n").filter((l) => !l.trimStart().startsWith("#")).join("\n");
  if (/\[\[headers\]\]|\[headers\.values\]/.test(active))
    fail("netlify.toml: [[headers]] duplicates public/_headers -- remove it (single source of truth)");
  if (/NEXT_PUBLIC_ADS_CONSENT_READY/.test(active))
    fail("netlify.toml: obsolete NEXT_PUBLIC_ADS_CONSENT_READY gate -- AdSense script is unconditional in page.tsx; remove the variable");
}
const nextConfig = readText("next.config.mjs", false);
if (nextConfig && /\bheaders\s*\(/.test(nextConfig))
  fail("next.config.mjs: headers() would be a second header source (and is ignored by static export)");

// --- 3. Redirects -------------------------------------------------------------
function parseRedirects(text, rel) {
  const rules = [];
  const seen = new Map();
  for (const [i, line] of text.split("\n").entries()) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const parts = line.trim().split(/\s+/);
    if (parts.length !== 3) {
      fail(`${rel}:${i + 1}: expected "<from> <to> <status>", got "${line.trim()}"`);
      continue;
    }
    const [from, to, status] = parts;
    if (!/^(301|302|200)!?$/.test(status)) fail(`${rel}:${i + 1}: bad status ${status}`);
    if (seen.has(from)) fail(`${rel}:${i + 1}: duplicate redirect source ${from} (first at line ${seen.get(from)})`);
    seen.set(from, i + 1);
    if (from.includes("*") && !to.includes(":splat"))
      fail(`${rel}:${i + 1}: splat source ${from} without :splat target`);
    if (from.toLowerCase() === "/ads.txt" && status.endsWith("!"))
      fail(`${rel}:${i + 1}: /Ads.txt must NOT be forced (301!) -- case-insensitive self-loop risk; documented exception`);
    rules.push({ from, to, status });
  }
  return rules;
}
const redirectsText = readText("public/_redirects");
let rules = [];
if (redirectsText) {
  rules = parseRedirects(redirectsText, "public/_redirects");
  const byFrom = new Map(rules.map((r) => [r.from, r]));
  // Preservation targets that live in the source file (canonical .html rules
  // are generated by scripts/export.mjs into out/_redirects).
  const preservation = JSON.parse(readText("data/preservation.json") || '{"routes":{}}');
  for (const [from, to] of Object.entries(preservation.routes)) {
    if (Array.isArray(to) || from.endsWith(".html")) continue;
    const rule = byFrom.get(from);
    if (!rule) fail(`public/_redirects: missing preservation redirect ${from} -> ${to}`);
    else if (rule.to !== to)
      fail(`public/_redirects: ${from} -> ${rule.to}, preservation.json wants ${to}`);
  }
}

// --- 4. Publisher identity / verification (must not drift) -------------------
const adsTxt = readText("public/ads.txt");
if (adsTxt && adsTxt.trim() !== "google.com, pub-1255729468967104, DIRECT, f08c47fec0942fa0")
  fail(`public/ads.txt: unexpected record "${adsTxt.trim()}"`);
const verify = readText("public/google6cf348dae9b116c4.html");
if (verify && verify.trim() !== "google-site-verification: google6cf348dae9b116c4.html")
  fail("public/google6cf348dae9b116c4.html: verification content changed");
const siteTs = readText("src/lib/site.ts", false);
if (siteTs && !siteTs.includes('"ca-pub-1255729468967104"'))
  fail("site.ts: publisher ID ca-pub-1255729468967104 not found");
// AdSense approval readiness: script present and ungated in source, privacy
// wording discloses it. Approval itself is Google's decision -- not checked.
const pageTsx = readText("app/[[...slug]]/page.tsx", false);
if (pageTsx) {
  if (!pageTsx.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=") || !pageTsx.includes("ca-pub-1255729468967104"))
    fail("page.tsx: AdSense script (ca-pub-1255729468967104) missing");
  if (/NEXT_PUBLIC_ADS_CONSENT_READY/.test(pageTsx))
    fail("page.tsx: obsolete NEXT_PUBLIC_ADS_CONSENT_READY consent gate still present");
  if (!/AdSense/.test(pageTsx) || !pageTsx.includes("/ads.txt"))
    fail("page.tsx: privacy wording must disclose AdSense and link /ads.txt");
}

// --- 5. Built output, when present -------------------------------------------
const outHeaders = readText("out/_headers", false);
if (outHeaders === null) notes.push("out/ not built: skipped out/_headers + out/_redirects checks (run npm run build)");
else {
  if (headersText && outHeaders !== headersText)
    fail("out/_headers differs from public/_headers -- rebuild; do not hand-edit out/");
  const outRedirects = readText("out/_redirects", false);
  if (!outRedirects) fail("out/_redirects missing after build");
  else {
    const outRules = parseRedirects(outRedirects, "out/_redirects");
    const ads = outRules.find((r) => r.from === "/Ads.txt");
    if (!ads) fail("out/_redirects: /Ads.txt rule missing (generated by scripts/export.mjs)");
    else if (ads.to !== "/ads.txt" || ads.status !== "301")
      fail(`out/_redirects: /Ads.txt must be "/ads.txt 301" non-forced, got "${ads.to} ${ads.status}"`);
    notes.push(`out/_redirects: ${outRules.length} rules`);
  }
  for (const rel of ["out/index.html", "out/blog/one-ton-ac.html"]) {
    const html = readText(rel, false);
    if (html && !html.includes("adsbygoogle.js?client=ca-pub-1255729468967104"))
      fail(`${rel}: AdSense script missing from built HTML -- rebuild`);
  }
}

for (const n of notes) console.log("note:", n);
if (errors.length) {
  console.error(`check:headers FAILED (${errors.length}):`);
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log(
  `check:headers PASS -- ${blocks.size} header blocks, ${rules.length} source redirects, single source public/_headers, AdSense script present + ungated, CSP allows googlesyndication (local config only; CDN responses + Google approval unverified)`,
);
