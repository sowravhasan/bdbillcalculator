# BD Electricity, Bangladesh Electricity Bill Calculator

**Live:** https://bdbillcalculator.netlify.app/
**Built by [Sowrav Hasan](https://sowravhasan.pages.dev/)**, AI Automation & Web Developer, Bangladesh.
Creator of [Pixira](https://pixira.pages.dev/) · [GitHub](https://github.com/sowravhasan) · [LinkedIn](https://www.linkedin.com/in/sowrav-hasan/) · [Fiverr](https://www.fiverr.com/sowrav_hasan)

A free, bilingual (English / বাংলা) electricity bill calculator and A–Z guide for Bangladesh. Estimate your monthly bill before it arrives, understand unit prices and tariff slabs, find your distributor, and solve common billing and meter problems, no sign-up, no account number needed.

## Features

- **Bill calculator**, residential, commercial and other customer classes; prepaid and postpaid meters; unit-based slab pricing with VAT and demand charges
- **75 pages**, 40 blog articles plus calculators, tariff/rate pages, service guides, area/distributor pages, FAQ and an Electricity A–Z directory
- **Bilingual**, full English and বাংলা versions with a language switch, including Banglish search terms (polli bidyut, current bill, load shedding, মিটারে টাকা ঢুকেনি)
- **Distributor finder**, DPDC, DESCO, NESCO, WZPDCL, BREB/Palli Bidyut and more, with emergency and help contacts reachable from every page
- **Guides**, meter reading, bill correction, new connection, load increase, prepaid recharge problems, solar, energy-saving tips and safety
- **SEO-preserved migration**, original ranking URLs, keyword targeting, titles, structured data, Google verification and AdSense integration carried over from the legacy site
- **Fast and private**, Next.js static export, works on low-bandwidth phones, calculations run in your browser

## Tech stack

- Next.js (static export) + React + TypeScript
- Deployed on Netlify (GitHub → Netlify auto-deploy)

## Run locally

Use Node 24 and npm.

    npm ci
    npm run dev        # http://localhost:3000

Production:

    npm run build      # static site in out/
    npm run preview    # http://127.0.0.1:3100

Press Ctrl+C to stop. No account credentials are needed to build.

Security headers live only in `public/_headers`, see [docs/security-headers.md](docs/security-headers.md) and run `npm run check:headers`. AdSense script (`ca-pub-1255729468967104`) loads on home + article pages for Google review/ad serving; approval is Google's decision and is not guaranteed. Bangla: every page has a বাংলা toggle (in-page translation, same 75 URLs); audit with `npm run check:bn` after a build.

## Credit

Designed and built by **Sowrav Hasan**, [portfolio](https://sowravhasan.pages.dev/).

## Project structure

- `app/` routes, `src/components/` UI, `src/lib/` logic, `data/` content data, `public/` static files, `scripts/` checks, `docs/` notes and changelogs.
