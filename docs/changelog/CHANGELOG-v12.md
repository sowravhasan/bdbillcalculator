# BD Bill Calculator v12 changelog (2026-12-23)

Source: v11 zip. No production deploy and no AdSense review request was made.
Homepage title unchanged. AdSense publisher and ads.txt unchanged.

## URL and metadata changes (shown before deploy, per instructions)
- New crawlable blog pagination: /blog/page/2, /blog/page/3, /blog/page/4,
  /blog/page/5 (9 articles per page, unique titles, self canonicals,
  prev/next and numbered internal links). Pagination is in the HTML sitemap,
  deliberately not in the XML sitemap. Search and category filtering still
  work client-side on every blog page.
- New Bengali routes: /bn/blog, /bn/blog/<slug> for all 40 articles, and
  /bn/<tool> for all 7 tools, with en-BD/bn-BD/x-default hreflang pairs,
  self canonicals, Bengali titles/meta/H1s. Bengali article pages use the
  genuine existing translations of title, intro, worked example, notes
  (where fully translated) and FAQ, plus the slab table. The new long-form
  English expansion sections are not yet translated, so Bengali articles
  link to the full English guide. Only completed Bengali routes are in the
  sitemap and hreflang.
- Blog heading alignment: H1 changed from
  "Energy Saving Tips and Electricity Guides | Blog" to
  "Energy Saving Tips & Guides", matching the existing title
  "Energy Saving Tips & Guides | Bangladesh Electricity Bill Calculator Blog".
  The title itself did not change.
- Rates page title unchanged; its body disclaimer (June 2026 LT-A, checked
  22 December 2026, later changes unverified) already aligns with the title.
- No redirect changes. No existing URL was removed or renamed.

## Content
- Em dashes: 50 occurrences removed from content/UI/source strings
  (replaced with commas or hyphens). scripts/check.mjs now fails the build
  check if an em dash returns to main content or key source files.
- Tool pages (7) and service pages (9): unique intent, formula, worked
  example with engine taka values, input explanations, assumptions,
  limitations, 3 to 4 FAQs and contextual links (content.ts). No duplicated
  paragraphs across pages. /services/finder duplicate H1/H2 fixed
  ("Check the name printed on your statement"); assistant H2 renamed.
- /energy-tips expanded from 3 sections to a seven day measurement protocol
  (761 words in main), clearly differentiated from /blog and /services/saving.
- All 40 articles expanded with 4 unique sections each (expansions.json).
  Rendered main word count per article: 827 to 1,196 words. Slugs unchanged.
  Updated date moved to 23 Dec 2026 only because content genuinely changed;
  original publication dates kept where known.
- Trust pages dated 23 December 2026 (about, author, editorial policy,
  corrections, methodology, tariff sources, tariff history, contact).
  Author page uses a clean initials avatar; no stock or AI face.
- Contact: working Netlify form markup (honeypot, hidden form-name, email
  fallback kept). Owner step after deploy: Netlify, Forms, Form
  notifications, add email notification for the "contact" form, then send a
  test submission. Form delivery is unverified until that test.
- 404 page: header navigation, guide search box, popular tools, true 404.
- Images: descriptive alt text on blog cards and the featured image;
  width/height kept, lazy loading below the fold, AVIF cards and WebP covers
  already in place. Logo symbol keeps empty alt as decorative beside the
  brand name text.

## Sitemap, RSS, consent
- XML sitemap: 124 canonical URLs (76 from v11 plus 48 Bengali routes;
  pagination excluded). Per-page lastmod from scripts/lastmod.json: every
  listed page was genuinely updated or reviewed in v12 on 2026-12-23, which
  is why dates coincide; article publication dates remain in RSS/schema.
- RSS: 40 items, newest first, real publication dates (September 2025 for
  the 10 dated articles, 23 Dec 2026 for the rest), author and per-article
  category from cases.txt.
- HTML /sitemap grouped under Calculators, Services, Guides and blog,
  Company, Legal.
- CMP: documented precisely in docs/consent-cmp.md and on /privacy. The
  Google-certified message is configured in AdSense Privacy and messaging;
  no generic banner was added. Dashboard verification is still required.

## Measured evidence (local build, 2026-12-23)
- Build: 128 static pages including 4 pagination pages.
- check:seo: 124 canonical pages, 125 images, 97 external targets, internal
  links zero broken, preservation 35 routes, RSS order and em dash checks.
- Tests: 41/41 including all regression fixtures and postpaid rebate 0.
- Responsive QA (scripts/qa-v12.mjs): 360px and 390px, 10 page types,
  horizontal overflow 0 everywhere, one H1 everywhere, mobile menu opens,
  dark mode persists, /bn/blog lang=bn, axe violations 0 on 9 page types.
  Screenshots and report in qa/v12 (not in the upload zip).
- Lighthouse local (scripts/perf.mjs, local server without Netlify
  compression or cache headers, ads network unreachable in sandbox):
  mobile Performance 66, Accessibility 100, Best Practices 96, SEO 100;
  desktop Performance 99, Accessibility 100, Best Practices 96, SEO 100.
  Live PSI after deploy is the real measure and is unverified.
- Bangla toggle audit: 770 untranslated unique strings, almost all from the
  new v12 long-form English sections. The /bn/* routes are the completed
  Bengali surface; toggle translation of new sections remains open work.

## Preview deploy and live verification checklist
1. Upload the v12 zip contents to the GitHub repo root (not the folder).
2. Let Netlify build (npm run build, publish out, Node 24), or use a deploy
   preview branch first if preferred.
3. Check: homepage title unchanged, /blog/page/2 loads with 9 articles,
   /bn/blog and one /bn/blog article, one tool page guide section,
   contact form test submission arrives, /ads.txt exact record,
   an unknown URL returns true 404, an old URL such as
   /appliance-cost-calculator returns single-hop 301.
4. In AdSense, verify the European regulations consent message for this
   site (docs/consent-cmp.md) before requesting any review.
5. Run PageSpeed Insights mobile and desktop and compare with v11
   (mobile 99, desktop 100, Best Practices 96, Agentic 3/3).
