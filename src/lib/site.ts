import { currentYear } from "./calendar";
import { servicePages } from "./services";
import old from "../../data/original.json";
import expansionsData from "../../data/expansions.json";
export const expansions: Record<string, [string, string][]> =
  expansionsData as unknown as Record<string, [string, string][]>;
import fs from "node:fs";
import bnArticles from "../../data/bn/articles.json";
import bnPages from "../../data/bn/pages.json";
import bnUi from "../../data/bn/ui.json";
import bnGenerated from "../../data/bn/generated.json";
export const bnDict: Record<string, string> = {
  ...(bnGenerated as Record<string, string>),
  ...(bnUi as Record<string, string>),
  ...(bnPages as Record<string, string>),
  ...(bnArticles as Record<string, string>),
};
export const tr = (text: string) => bnDict[text] || text;
export const bnToolNames: Record<string, [string, string]> = {
  "meter-reading-calculator": ["মিটার রিডিং ক্যালকুলেটর", "শুরুর ও শেষের রিডিং থেকে ব্যবহৃত ইউনিট হিসাব করুন, গুণকসহ।"],
  "appliance-calculator": ["যন্ত্রের বিদ্যুৎ খরচ ক্যালকুলেটর", "ওয়াট, ঘণ্টা ও দিন থেকে প্রতিটি যন্ত্রের মাসিক ইউনিট ও খরচ দেখুন।"],
  "prepaid-calculator": ["প্রিপেইড রিচার্জ ক্যালকুলেটর", "রিচার্জের টাকা থেকে ভ্যাট ও ফি বাদ দিয়ে অবশিষ্ট ক্রেডিট মিলিয়ে দেখুন।"],
  "bill-comparison": ["মাসিক বিল তুলনা", "দুই মাসের বিল দিন অনুযায়ী মিলিয়ে প্রকৃত পার্থক্য দেখুন।"],
  "ips-calculator": ["আইপিএস ব্যাকআপ ক্যালকুলেটর", "ব্যাটারির ভোল্ট, অ্যাম্পিয়ার-ঘণ্টা ও লোড থেকে ব্যাকআপ সময় হিসাব করুন।"],
  "solar-calculator": ["ছাদের সৌরবিদ্যুৎ হিসাব", "প্যানেলের উৎপাদন, নিজের ব্যবহার ও খরচ ফেরতের সময় অনুমান করুন।"],
  "electricity-bill-to-units": ["টাকা থেকে ইউনিট ক্যালকুলেটর", "মাসিক বাজেট বা বিলের টাকায় কত ইউনিট পাওয়া যায় তা দেখুন।"],
};
export const origin = "https://bdbillcalculator.netlify.app";
export const pub = "ca-pub-1255729468967104";
export const email = "sowravhasan101@gmail.com";
export const previous: Record<string, { date: string; body: string[][] }> = old;
const notes = Object.fromEntries(
  fs
    .readFileSync("data/notes.txt", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [slug, ...text] = line.split("|");
      return [slug, text];
    }),
);
export const posts = fs
  .readFileSync("data/cases.txt", "utf8")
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
            JSON.stringify(previous[path] || "") +
            JSON.stringify(expansions[slug] || "")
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
  calculators: [
    "Electricity Calculators for Bangladesh",
    "All BD Bill Calculator tools in one place: meter reading, appliance cost, prepaid recharge, bill comparison, IPS backup, rooftop solar and bill to units.",
  ],
  blog: [
    "Energy Saving Tips & Guides",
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
  "blog/page/2": [
    "Electricity Guides, Page 2",
    "Bangladesh electricity guides, page 2 of 5: bills, meters, appliances and saving, with worked examples.",
  ],
  "blog/page/3": [
    "Electricity Guides, Page 3",
    "Bangladesh electricity guides, page 3 of 5: bills, meters, appliances and saving, with worked examples.",
  ],
  "blog/page/4": [
    "Electricity Guides, Page 4",
    "Bangladesh electricity guides, page 4 of 5: bills, meters, appliances and saving, with worked examples.",
  ],
  "blog/page/5": [
    "Electricity Guides, Page 5",
    "Bangladesh electricity guides, page 5 of 5: bills, meters, appliances and saving, with worked examples.",
  ],
  "bn/blog": [
    "বিদ্যুৎ সহায়িকা ও সাশ্রয়ের উপায়",
    "বাংলাদেশের বাসাবাড়ির বিল, মিটার, যন্ত্র ও সাশ্রয় নিয়ে বাংলায় সব সহায়িকা এক জায়গায়।",
  ],
  ...Object.fromEntries(
    Object.entries(bnToolNames).map(([k, v]) => ["bn/" + k, v]),
  ),
  ...Object.fromEntries(
    posts.map((p) => ["bn/" + p.path, [tr(p.title), tr(p.intro)]]),
  ),
  ...tools,
  ...servicePages,
  ...Object.fromEntries(posts.map((p) => [p.path, [p.title, p.intro]])),
};
export function cover(path: string) {
  return "/art/" + (path.replaceAll("/", "-") || "home") + ".webp";
}
