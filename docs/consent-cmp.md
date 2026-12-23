# Consent (CMP) for EEA and UK AdSense traffic

Status: documented, dashboard verification still required. No generic cookie
banner is used, because a generic banner does not satisfy Google consent
requirements for EEA and UK traffic.

## How it works on this site
- The AdSense script (publisher ca-pub-1255729468967104) loads on the home
  page and article pages.
- Google Funding Choices, Google's certified consent management platform,
  is presented by that script when a GDPR message is published for this
  site in the AdSense account and the visitor is in a region where consent
  is required.
- The content security policy already allows
  fundingchoicesmessages.google.com (script, connect, frame), so no header
  change is needed when the message is enabled.
- Declining consent does not block the calculators.

## Owner verification steps (AdSense dashboard)
1. Open AdSense, then Privacy and messaging.
2. Open European regulations and confirm a GDPR message exists and is
   published for bdbillcalculator.netlify.app, with Funding Choices as the
   consent management platform. Create and publish it if missing.
3. Preview the message from the dashboard, and if possible visit the live
   site through an EEA or UK location to confirm it appears.
4. Confirm the message links to /privacy, which describes AdSense cookies,
   consent choices and opt-out routes, dated 23 December 2026.
5. Only after this check should EEA and UK consent be described as live.
   Until then it is unverified, and no AdSense review should be requested
   on the assumption that consent is already presenting correctly.
