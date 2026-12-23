# v15 (2026-12-23) layout audit fix
- Checked all 124 sitemap pages rendered at desktop 1366, tablet 768, mobile 390 and 360: overflow, narrow columns, heading order, clipped text, empty sections, broken images, alt text, table overflow.
- Fixed toolLinks cards (home, blog, calculators, 7 tool pages): card title was squeezed to a 14px vertical column by the long description in a flex row. Cards now use a grid with icon, title and description stacked. Homepage height dropped from 10146px to 8723px desktop and 18822px to 14822px mobile.
- Fixed heading order: /services/dispute complaint draft H3 to H2; /disclaimer gained two H2 sections (What the estimate covers, What can differ on a real bill).
- /services/rates tariff table is wider than mobile inside its labelled horizontal scroll region; page itself does not overflow. Kept by design.
- Added scripts/layout-audit.mjs for repeat rendered layout checks.
- No URL, title, meta, calculator or AdSense change. Deploy is the owner step; live PSI unverified until deploy.
