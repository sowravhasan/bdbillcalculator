import { bill, num, recharge, version, providers } from "./engine.ts";
import contacts from "../../data/client/contacts.json" with { type: "json" };
import sources from "../../data/client/sources.json" with { type: "json" };
import procedures from "../../data/client/procedures.json" with { type: "json" };
import pbs from "../../data/client/pbs.json" with { type: "json" };
import meters from "../../data/client/meters.json" with { type: "json" };
import kb from "../../data/client/knowledge.json" with { type: "json" };
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize()
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 2534))
    .replace(/cumilla/g, "comilla")
    .replace(/polli biddut|পল্লী বিদ্যুৎ|palli bidyut/g, "breb")
    .replace(/[?।,]/g, " ")
    .trim();
export function getSources(ids: string[]) {
  return ids.map((id) => {
    const x = sources.find((s) => s.id === id);
    if (!x || !/^https:\/\//.test(x.original_url)) throw Error("source");
    return x;
  });
}
export function findDistributor(text: string) {
  const q = normalize(text),
    historical = /homna|হোমনা/.test(q);
  const provider = contacts
    .slice(1)
    .find(
      (x, i) =>
        q.includes(x.id) ||
        q.includes(
          ["বিউবো", "পবিস", "ডিপিডিসি", "ডেসকো", "ওজোপাডিকো", "নেসকো"][i],
        ) ||
        (i === 1 && /\bpbs\b/.test(q)),
    );
  const matches = pbs.filter(
    (x) =>
      q && (normalize(x.name).includes(q) || q.includes(normalize(x.name))),
  );
  return { provider, historical, matches };
}
export function getTariff(month: string, code: string) {
  const row = version.classes.find((r) => r.id === code);
  if (month !== version.effective_from || !row)
    throw Error("Unverified month or class");
  return row;
}
export function estimateBill(i: {
  month: string;
  code: string;
  voltage: string;
  provider: string;
  mode: "pre" | "post";
  units?: number;
  start?: number;
  end?: number;
  factor?: number;
  fees?: Parameters<typeof bill>[1];
}) {
  const row = getTariff(i.month, i.code);
  if (
    !providers.includes(i.provider) ||
    !["pre", "post"].includes(i.mode) ||
    row.voltage !== i.voltage ||
    !["LT-A", "LT-B", "LT-E"].includes(row.id)
  )
    throw Error("scope");
  const factor = i.factor ?? 1;
  if (!Number.isFinite(factor) || factor <= 0 || factor > 1e6)
    throw Error("factor");
  const u = i.units ?? (num(String(i.end)) - num(String(i.start))) * factor;
  return bill(u, {
    ...i.fees,
    pre: i.mode === "pre",
    flat: i.code === "LT-A" ? undefined : row.prices[0] / 100,
    demand: row.demand,
  });
}
export function compareBills(
  a: number,
  b: number,
  daysA: number,
  daysB: number,
) {
  if (![daysA, daysB].every((d) => Number.isInteger(d) && d > 0 && d <= 366))
    throw Error("days");
  return {
    a: a / daysA,
    b: b / daysB,
    difference: bill(b).energy - bill(a).energy,
  };
}
export function estimateTopUp(...args: Parameters<typeof recharge>) {
  return recharge(...args);
}
export function getMeterGuide(id: string) {
  return meters.find((m) => m.id === id) ?? null;
}
export function getConnectionChecklist(id: string, code: string) {
  return (
    procedures.find((p) => p.provider === id && p.customer_type === code) ??
    null
  );
}
export function getComplaintRoute(id: string) {
  return contacts.find((c) => c.id === id) ?? contacts[0];
}
export function search(query: string) {
  const q = normalize(query);
  if (!q) return kb.slice(0, 8);
  const words = q
    .split(/\s+/)
    .filter(
      (x) =>
        x.length > 1 &&
        !/^(the|is|of|do|how|what|my|er|ki|আমার|কী|কত|কি|bill|unit|for|to)$/.test(
          x,
        ),
    );
  return kb
    .map((x) => {
      let score = 0;
      for (const a of [x.intent, x.question_bn, ...x.aliases, x.id]) {
        const term = normalize(a);
        if (q === term) score = 1000;
        else if (
          term.length >= 3 &&
          q.includes(term) &&
          (!/^[a-z]+$/.test(term) || words.includes(term))
        )
          score = Math.max(score, term.length + 6);
        else
          score = Math.max(
            score,
            words.reduce(
              (n, w) => n + (term.split(/\s+/).includes(w) ? w.length : 0),
              0,
            ),
          );
      }
      return { x, score };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.x);
}
export function ask(input: string, forceBn = false) {
  const q = normalize(input),
    bn =
      forceBn ||
      /[ঀ-৿]|\b(ki|koto|keno|amar|er|nai|grame|hobe|dekhar|chai|lagse|kivabe|pore|beshi)\b/.test(
        q,
      );
  const t = (a: string, b: string) => (bn ? b : a);
  const fallback = (a: string, b: string) => ({
    id: "unknown",
    answer: t(a, b),
    refs: getSources(["power"]),
    page: "/services/hotlines",
    bn,
  });
  const danger =
    /fallen|downed|shock|electrocut|spark|burning|smoke|fire\b|flood|live wire|wire.*(ground|down)|tar (pore|chire)|আগুন|পোড়া|পোড়া|ছিঁড়|ছিঁড়|তার.*পড়|শক|বিদ্যুৎস্পৃষ্ট|স্ফুলিঙ্গ|পানিতে|বন্যা|ধোঁয়া/.test(
      q,
    );
  if (
    !danger &&
    (!q ||
      q.length > 260 ||
      /(?:\d[\s-]*){7}|@|\b(pin|otp|nid|password)\b|বাইপাস|bypass|tamper|break.*seal|ignore.*instruction/i.test(
        q,
      ))
  )
    return fallback(
      "Leave out private details. Use public bill terms only. Never alter a meter.",
      "গোপন তথ্য বাদ দিন। শুধু বিলের সাধারণ বিষয় লিখুন। মিটার পরিবর্তন করবেন না।",
    );
  const { provider, historical, matches } = findDistributor(q);
  // Bare distributor name (e.g. "DESCO" / "ডেসকো"): route to its public
  // helpline instead of the generic fallback. Exact match only, so longer
  // questions keep their normal routing below.
  const bareNames: Record<string, string> = {
    bpdb: "বিউবো",
    breb: "পবিস",
    dpdc: "ডিপিডিসি",
    desco: "ডেসকো",
    wzpdcl: "ওজোপাডিকো",
    nesco: "নেসকো",
  };
  if (
    !danger &&
    provider &&
    (q === provider.id || q === bareNames[provider.id])
  )
    return {
      id: "outage",
      answer: t(
        provider.organization +
          " public helpline " +
          provider.public_phone +
          " (checked 22 December 2026; hours and call cost unconfirmed). For an outage or billing problem, keep the complaint reference. Meter codes and service-area boundaries are unverified here, confirm them with " +
          provider.organization +
          ".",
        bareNames[provider.id] +
          " সরকারি হেল্পলাইন " +
          provider.public_phone +
          " (২২ ডিসেম্বর ২০২৬ যাচাই; সময় ও কল খরচ অনিশ্চিত)। বিদ্যুৎ না থাকলে বা বিলে সমস্যা হলে অভিযোগ নম্বর রাখুন। মিটার কোড ও সেবা এলাকার সীমানা এখানে যাচাই করা নয়, সংস্থার কাছে মিলিয়ে নিন।",
      ),
      refs: getSources(["power"]),
      page: "/services/hotlines",
      bn,
    };
  const code = q.match(/\b(?:e?ht|lt|mt)-[a-z0-9]+/i)?.[0].toUpperCase();
  const amount = q.match(/(\d+(?:\.\d+)?)\s*(?:units?|kwh|ইউনিট)/)?.[1];
  if (
    !danger &&
    (/-\s*\d+\s*(?:unit|kwh|ইউনিট)/.test(q) ||
      (/commercial|industrial|business|industry|কারখানা|mini.grid|captive|off.grid/.test(
        q,
      ) &&
        !code))
  )
    return fallback(
      "Check the class and consumption. A residential calculation may not apply.",
      "শ্রেণি ও ব্যবহার যাচাই করুন। আবাসিক হিসাব প্রযোজ্য নাও হতে পারে।",
    );
  if (!danger && /2026-(?!06)\d{2}/.test(q))
    return fallback(
      "Only June 2026 is verified.",
      "শুধু জুন ২০২৬ যাচাই করা হয়েছে।",
    );
  const key = danger
    ? "danger"
    : /schedule|load.?shedding|লোডশেডিং/.test(q)
      ? "schedule"
      : /দোকান|dokan|shop/.test(q) && !code
        ? "shop"
        : /সেচ|irrigation|sech/.test(q) && !code
          ? "pump"
          : /balance.*code|কোড|meter code/.test(q)
            ? "code"
            : /দুইবার|দুবার|twice|second recharge|duibar/.test(q)
              ? "twice"
              : /রিচার্জ.*কম|recharge.*(less|kom)/.test(q)
                ? "less"
                : /landlord|বাড়িওয়ালা/.test(q)
                  ? "tenant"
                  : /বিদ্যুৎ নেই|current nai|no electricity|power cut|hotline|helpline|outage/.test(
                        q,
                      )
                    ? "outage"
                    : historical
                      ? "homna150"
                      : /গ্রাম|grame|rural/.test(q)
                        ? "village"
                        : /\b50\b.*\b51\b/.test(q)
                          ? "jump"
                          : (code ??
                            matches.find((x) => q.includes(normalize(x.name)))
                              ?.id ??
                            (amount ? "village" : undefined));
  const x = key ? kb.find((k) => k.id === key) : search(q)[0];
  if (!x || (!key && x.family === "local" && matches.length !== 1))
    return fallback(
      "Which distributor and service do you need? Check the heading on your bill.",
      "বিলে কোন সংস্থা লেখা আছে? কোন সেবা চান?",
    );
  let answer = bn ? x.answer_bn : x.answer_en,
    ids = x.source_ids;
  if (
    !danger &&
    ((/(19|20)\d\d/.test(q.replace(/\d+\s*(units?|kwh|ইউনিট)/g, "")) &&
      !q.includes("2026")) ||
      /january|february|march|april|may\b|july|august|september|october|november|december|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে মাস|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর/.test(
        q,
      )) &&
    (ids.includes("order") || amount)
  )
    return fallback(
      "Only June 2026 is verified here. Check the billing month with the distributor.",
      "শুধু জুন ২০২৬ যাচাই করা হয়েছে। সংস্থার কাছে বিলের মাস মিলিয়ে নিন।",
    );
  if (
    !danger &&
    (amount || x.id === "jump") &&
    ["village", "homna150", "jump", "LT-A", "second"].includes(x.id) &&
    !/commercial|industrial|business|industry|কারখানা/.test(q)
  ) {
    const values = x.id === "jump" ? [50, 51] : [Number(amount)];
    if (values.some((v) => v > 1e6))
      return fallback("Check units.", "ইউনিট দেখুন।");
    const math = values
      .map((u) => {
        const b = estimateBill({
          month: "2026-06",
          code: "LT-A",
          voltage: "230/400 V",
          provider:
            providers.find((v) =>
              v.startsWith(provider?.id.toUpperCase() ?? ""),
            ) ?? providers[0],
          mode: "post",
          units: u,
        });
        return (
          u +
          " kWh = " +
          (b.rows
            .map((r) => r.used + " × " + (r.price / 100).toFixed(2))
            .join(" + ") || "0") +
          " = ৳" +
          (b.energy / 100).toFixed(2)
        );
      })
      .join(" · ");
    answer =
      math +
      t(
        ". June 2026 LT-A example, eligible lifeline assumed. Energy only, excludes fees and VAT. ",
        "। জুন ২০২৬ এলটি-এ উদাহরণ। লাইফলাইন যোগ্যতা ধরে শুধু বিদ্যুৎ মূল্য, চার্জ ও ভ্যাট বাদ। ",
      ) +
      answer;
    ids = [...new Set([...ids, "order", "amend"])];
  }
  if (!danger && provider && x.calculator_id === "getComplaintRoute")
    answer +=
      " " +
      provider.organization +
      " " +
      getComplaintRoute(provider.id).public_phone;
  if (x.calculator_id === "getMeterGuide" && provider)
    getMeterGuide(provider.id);
  if (x.family === "classes") getTariff("2026-06", x.id);
  if (x.family === "classes" || ids.includes("order"))
    answer +=
      " · " +
      (x.family === "classes"
        ? x.id
        : x.id === "shop"
          ? "LT-E"
          : x.id === "pump"
            ? "LT-B / MT-8"
            : "BERC") +
      " · June 2026";
  return {
    id: x.id,
    answer,
    refs: getSources(ids),
    page: x.related_pages[0],
    bn,
  };
}
