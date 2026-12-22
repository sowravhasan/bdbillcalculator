# Security headers, redirects and ads state (v7)

## Single source of truth

`public/_headers` is the ONLY place security/cache headers are defined.
Next.js static export copies it to `out/_headers`, so the same policy applies
to a GitHub→Netlify build and to a manual ZIP deploy of `out/` (where
`netlify.toml` is not present). `scripts/server.mjs` already reads
`out/_headers` for local preview, so preview matches production config.

Do not re-add `[[headers]]` to `netlify.toml` or `headers()` to
`next.config.mjs` (the latter is ignored by static export anyway).
`npm run check:headers` fails on a duplicate source, a BOM, absent or
conflicting headers, a weakened CSP, duplicate/broken redirects, or drift in
`ads.txt`, the Google verification file, or the publisher ID. It runs at the
start and end of `npm run check:all` (source first, built `out/` second).
It is a **local configuration check only** — it does not verify what the CDN
actually serves. Production responses remain **unverified** until checked
after deploy (checklist below).

History: the v6 ZIP defined the identical policy twice (`public/_headers`
and `netlify.toml [[headers]]`, byte-identical values, both BOM-free in the
ZIP). The improvement prompt describes a BOM and a different CSP in the
owner's separate Windows workspace — that copy is not in this repo and was
not verified here; do not assume the BOM caused any earlier issue. The
duplicate is removed so the two can never drift apart.

## Policy kept

`X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `object-src 'none'`,
`base-uri 'self'`, `form-action 'self'`, `default-src 'self'`,
`X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy: geolocation=(), camera=(), microphone=()`,
HSTS `max-age=31536000; includeSubDomains` (Netlify serves HTTPS; HSTS has no
`preload` — adding it is a separate, hard-to-reverse decision), and immutable
1-year caching for `/_next/static/*`.

Remaining risks, documented not hidden:

- `script-src 'unsafe-inline'` (and `style-src 'unsafe-inline'`) remain
  because the Next.js static-export inline bootstrap needs them. A
  hash-based policy was **not** tested in isolation in this pass, so it was
  not tightened — removing it without a working replacement would break
  hydration. `'unsafe-eval'` is not allowed and the checker enforces that.
- CSP is defence-in-depth, not a guarantee. No claim of complete security.

## Advertising: AdSense script enabled for approval review

The AdSense script loads **unconditionally** on home + article pages
(`app/[[...slug]]/page.tsx`, plain async script tag):

`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1255729468967104`

The earlier `NEXT_PUBLIC_ADS_CONSENT_READY` consent gate was removed
(2026-12-22, owner instruction) so the script is present in every build --
GitHub and manual-ZIP alike -- for Google's site review and, if approved,
ad serving/measurement. No env var is needed; `check:headers` fails if the
gate or the variable reappears, if the script/publisher ID drifts, if CSP
stops allowing `*.googlesyndication.com`, or if built home/article HTML
lacks the script.

Approval readiness kept intact: lowercase `/ads.txt` with the existing
DIRECT record, `ca-pub-1255729468967104` publisher ID (`site.ts`,
`google-adsense-account` meta), Google verification file, privacy page
disclosing AdSense cookies/identifiers and linking `/ads.txt` and Google's
advertising practices, about/contact pages, navigation and original
content. **Approval is Google's decision and is not guaranteed**; consent
behaviour in regions requiring it depends on Google's consent tooling and
account settings and is **unverified** here.

The AdSense/DoubleClick/Funding Choices CSP origins are therefore in use.
Do not remove them without also removing the script.

## Redirects and the /Ads.txt exception (94/95)

`public/_redirects` holds 11 source rules. `scripts/export.mjs` generates
`out/_redirects`: 9 `.html` variants of the non-splat source rules + the 11
source rules + one forced `301!` `.html`→canonical rule per canonical page
(75) + `/index / 301!` + `/Ads.txt /ads.txt 301` = 97 rules.

`/Ads.txt` is the known non-redirecting case: checked live 2026-12-22,
`/ads.txt` and `/Ads.txt` both return the identical record, i.e. Netlify
serves the file regardless of case and the non-forced 301 never fires. This
is accepted as an intentional exception: lowercase `/ads.txt` (the URL
crawlers use) returns 200 `text/plain` with the correct record, and forcing
the rule (`301!`) risks a case-insensitive self-redirect loop on `/ads.txt`
itself. Do not force it. `check:headers` fails if it is forced. If a live
redirect suite reports 94/95, this case-insensitive `ads.txt` serving is the
expected explanation; the exact composition of that external suite was not
in this repo, so that mapping is **unverified**.

Also fixed: `/appliance-power-consumption-bangladesh` now points directly to
`/appliance-calculator` in `public/_redirects` (matching
`preservation.json`); previously the source said `/?mode=appliances` and
`scripts/export.mjs` silently rewrote it during build. The rewrite is
removed — source and built output now agree.

## Post-deploy verification checklist (production, not done here)

1. `curl -sI` (or browser devtools) on `/`, `/blog`, `/services`, a 404 URL
   and a `/_next/static/*` asset: all six security headers present exactly
   once, values matching `public/_headers`; immutable cache only on static.
2. `/ads.txt` → 200 `text/plain`, existing record. `/Ads.txt` → same record
   (documented exception, not a failure).
3. Spot-check redirects: `/privacy-policy`, `/articles/<slug>`,
   `/appliance-power-consumption-bangladesh`, `/index.html`, one article
   `.html` URL → single 301 to the canonical target, no chains/loops.
4. Home + one article: hydration works, calculator responds, fonts load,
   PDF/CSV download works, no CSP console errors, and the AdSense request
   to pagead2.googlesyndication.com fires (200 or Google-side response).
5. In AdSense: site status, ads.txt status; request review if pending.
   No Netlify env var is needed for ads.

## Rollback

Headers/redirects only: restore the previous deploy in Netlify
(Deploys → previous → Publish deploy), or redeploy the v6 ZIP. No data or
URL changes are involved; `ads.txt`, verification and all 75 canonical pages
are unchanged.

## Duplicate domain: cannot be fixed from this repo

`public/_redirects` only runs on the Netlify site it is deployed to. It
cannot redirect a different domain or a second Netlify site (for example a
duplicate deploy such as the previously observed
`billcalculatorpro.netlify.app`, whose live state must be re-checked
manually). Fix that in Netlify, not here: either delete/unpublish the
duplicate site, or add the duplicate domain to this site under Domain
management and set the primary domain so Netlify redirects the alias.
Do not add a cross-domain rule to `_redirects` expecting it to affect the
other site; it will not fire there. Canonical tags already point to
`https://bdbillcalculator.netlify.app/` on all 75 pages.
