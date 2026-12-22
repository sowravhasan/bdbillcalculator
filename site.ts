import { currentYear } from "./calendar";
import { servicePages } from "./services";
import old from "./original.json";
import fs from "node:fs";
export const origin = "https://bdbillcalculator.netlify.app";
export const pub = "ca-pub-1255729468967104";
export const email = "sowravhasan101@gmail.com";
export const previous: Record<string, { date: string; body: string[][] }> = old;
const notes = Object.fromEntries(
  fs
    .readFileSync("notes.txt", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [slug, ...text] = line.split("|");
      return [slug, text];
    }),
);
export const posts = fs
  .readFileSync("cases.txt", "utf8")
  .trim()
  .split(/\r?\n/)
  .map((line) => {
    const [slug, category, icon, title, intro, a, b, body, q, answer] =
        line.split("|"),
      path = "blog/" + slug;
    return {
      note: notes[slug],
      path,
      category,
      icon,
      title,
      intro,
      a: +a,
      b: +b,
      body,
      q,
      answer,
      date: previous[path]?.date || "",
      minutes: Math.max(
        1,
        Math.ceil(
          (
            line +
            (notes[slug]?.join(" ") || "") +
            JSON.stringify(previous[path] || "")
          ).split(/\s+/).length / 200,
        ),
      ),
    };
  });
export const tools: Record<string, string[]> = {
  "meter-reading-calculator": [
    "Meter reading calculator",
    "Subtract the opening register from the closing register and apply the printed multiplier. A move from 320 to 385 with factor 2 means 130 kWh. Enter both dates to measure elapsed days.",
    "meter-reading-multiplier",
  ],
  "appliance-calculator": [
    "Appliance electricity cost calculator",
    "Multiply input watts by quantity, active hours, days and duty fraction, then divide by 1,000. A 75 W fan for 8 hours over 30 days uses 18 kWh. Add the rest of your home to see incremental cost.",
    "ceiling-fan-hours",
  ],
  "prepaid-calculator": [
    "Prepaid electricity recharge calculator",
    "Start with the gross deposit. Deduct included VAT, unsettled monthly fees and recoveries. Apply the rebate to positive credit. A second payment in the same month may have no fixed fees.",
    "prepaid-first-recharge",
  ],
  "bill-comparison": [
    "Monthly bill comparison and savings",
    "Compare two periods using the same price assumptions. We scale B to the days in A before applying slabs. For example, 310 units in 31 days becomes 300 over 30.",
    "seasonal-energy-management-bangladesh",
  ],
  "ips-calculator": [
    "IPS battery backup calculator",
    "Multiply bank volts by amp-hours, usable fraction and inverter efficiency. Divide delivered watt-hours by total running watts. A 480 Wh supply supports 120 W for roughly four hours.",
    "ips-backup",
  ],
  "solar-calculator": [
    "Rooftop solar output and payback",
    "Multiply array kW by daily peak sun hours, performance ratio and days. A 2 kW system at four equivalent hours and 75% performance yields about 180 units in 30 days. Credit only simultaneous use.",
    "solar-panel-guide-bangladesh-homes",
  ],
  "electricity-bill-to-units": [
    "Electricity bill to units calculator for Bangladesh",
    "Enter a monthly amount in taka to find how many whole kWh it covers after demand, meter rent and VAT. Adjust the figures to match your bill.",
    "hundred-unit-budget",
  ],
};
export const pages: Record<string, string[]> = {
  "": [
    "Bangladesh Electricity Bill Calculator",
    "Calculate your monthly bill, check prepaid deductions or turn a taka budget into units.",
  ],
  bn: [
    "বাংলাদেশ বিদ্যুৎ বিল ক্যালকুলেটর " + currentYear(true),
    "ইউনিট, মিটার রিডিং বা যন্ত্রের ব্যবহার থেকে মাসিক খরচ হিসাব করুন।",
  ],
  blog: [
    "Energy Saving Tips and Electricity Guides | Blog",
    "Explore household bills, appliance measurements and energy decisions in Bangladesh.",
  ],
  "energy-tips": [
    "Energy Saving Tips for Bangladesh Homes",
    "Use seven days of readings to choose one change you can measure.",
  ],
  "bangladesh-electricity-rates-2026": [
    "Electricity Unit Price in Bangladesh for " + currentYear(),
    "Check the corrected June LT-A schedule and compare energy charges at common monthly totals.",
  ],
  about: [
    "About BD Bill Calculator",
    "Sowrav Hasan built this independent tool to help households in Bangladesh understand the arithmetic behind electricity bills.",
  ],
  author: [
    "Sowrav Hasan",
    "Web developer and owner of BD Bill Calculator. Sowrav maintains the site and its calculation software. The site has no authority to set tariffs or change accounts.",
  ],
  contact: [
    "Contact Sowrav Hasan",
    "Report a calculation difference or suggest an improvement by email. For outages and payments, use the distributor on your statement.",
  ],
  privacy: [
    "Privacy Policy and Local Storage",
    "Calculations run in your browser. Saving keeps the last ten summaries on this device, including any appliance names. Avoid personal information on shared devices.",
  ],
  terms: [
    "Terms of Service",
    "Use the calculator for personal estimates and education. Your distributor determines the amount due.",
  ],
  disclaimer: [
    "Estimate limitations",
    "The calculator covers a single standard residential month. Minimum charges, special connections, time-of-use pricing, export settlement and provider rounding can change the payable amount.",
  ],
  "editorial-policy": [
    "Editorial policy",
    "We separate published tariff rows from hypothetical household examples. Examples show assumptions and intermediate arithmetic so readers can reproduce the result.",
  ],
  corrections: [
    "Corrections policy",
    "Send the month, category, units and the first line that differs. Remove names, phone numbers, addresses, meter IDs, account numbers and payment codes.",
  ],
  methodology: [
    "Electricity Bill Calculation Methodology",
    "Rebuild one residential month using the opening and closing readings, connection class and the individual charges on your bill.",
  ],
  "tariff-sources": [
    "Electricity tariff sources",
    "Read the original BERC notice together with the correction. The later notice replaces the first two residential prices.",
  ],
  "tariff-history": [
    "Tariff update history",
    "On 3 June 2026 BERC issued the retail schedule. On 4 June it restored the earlier lifeline and first band prices for the June billing month.",
  ],
  faq: [
    "Frequently asked questions",
    "Find out how to handle meter changes, lifeline eligibility and differences between a recharge and a monthly statement.",
  ],
  sitemap: [
    "Site directory",
    "Browse the calculators, electricity references, editorial policies and all household guides.",
  ],
  ...tools,
  ...servicePages,
  ...Object.fromEntries(posts.map((p) => [p.path, [p.title, p.intro]])),
};
export function cover(path: string) {
  return "/art/" + (path.replaceAll("/", "-") || "home") + ".webp";
}
