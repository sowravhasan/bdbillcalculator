"use client";
import { useEffect, useState } from "react";
import {
  bill,
  tariff,
  providers,
  presets,
  num,
  units,
  recharge,
  budgetUnits,
} from "../lib/engine";
import {
  Zap,
  Gauge,
  Plug,
  BatteryCharging,
  ArrowLeftRight,
  Download,
  History,
  RotateCcw,
  Printer,
  Copy,
  Bookmark,
  Share2,
  Wallet,
  ArrowUpRight,
  Activity,
} from "lucide-react";
const modes = ["Units", "Meter", "Appliances", "Recharge", "Compare", "Budget"];
const initial = {
  printed: "",
  budget: "1000",
  u: "100",
  load: "2",
  rent: "0",
  vat: String(tariff.vat),
  demand: String(tariff.demand),
  extra: "0",
  debt: "0",
  fee: "0",
  days: "30",
  start: "1000",
  end: "1100",
  factor: "1",
  rate: "8.50",
  month: "2026-06",
  opening: "0",
  channelFee: "0",
  amount: "1000",
  used: "0",
  other: "150",
  period: "30",
  base: "0",
};
const exampleDevice = {
  name: "Water heater",
  w: "1000",
  q: "1",
  h: "2",
  d: "30",
  p: "100",
};
type Saved = { text: string; total: number };
export default function Calculator({
  bn = false,
  mode = 0,
  example = 100,
  home = false,
}: {
  bn?: boolean;
  mode?: number;
  example?: number;
  home?: boolean;
}) {
  const t = (a: string, b: string) => (bn ? b : a);
  const sample = {
    ...exampleDevice,
    name: bn ? "ওয়াটার হিটার" : exampleDevice.name,
  };
  const labels =
    "সিলিং ফ্যান|টেবিল ফ্যান|এলইডি বাতি|টিউব লাইট|ফ্রিজ|ডিপ ফ্রিজ|টেলিভিশন|ডেস্কটপ|গেমিং পিসি|ল্যাপটপ|ওয়াইফাই রাউটার|মোবাইল চার্জার|ওয়াশিং মেশিন|রাইস কুকার|কেটলি|মাইক্রোওয়েভ|ওভেন|ইনডাকশন চুলা|ইস্ত্রি|পানির পাম্প|ওয়াটার হিটার|এয়ার কুলার|১ টন এসি|১.৫ টন এসি|২ টন এসি|ইনভার্টার এসি|নন-ইনভার্টার এসি|আইপিএস".split(
      "|",
    );
  const devices = bn
    ? Object.fromEntries(Object.values(presets).map((w, i) => [labels[i], w]))
    : presets;
  const [m, M] = useState(mode),
    [v, V] = useState({ ...initial, u: String(example) }),
    [plan, P] = useState("post"),
    [life, L] = useState(true),
    [paid, D] = useState(false),
    [provider, A] = useState(providers[0]),
    [items, I] = useState([sample]),
    [saved, S] = useState<Saved[]>([]),
    [note, N] = useState(""),
    [from, F] = useState(""),
    [to, T] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search),
      p = q.get("provider");
    const norm=p?.toUpperCase(); const match=providers.find(x=>x.toUpperCase()===norm||x.toUpperCase().startsWith(norm+" ")); if(match) A(match);
    if (q.get("mode") === "appliances") M(2);
    try {
      const list = JSON.parse(localStorage.bdb || "[]");
      if (Array.isArray(list))
        S(
          list
            .filter(
              (x) => typeof x?.text === "string" && Number.isFinite(x.total),
            )
            .slice(0, 10),
        );
    } catch {}
  }, []);
  const fmt = (x: number) =>
    x.toLocaleString(bn ? "bn-BD" : "en-US", { maximumFractionDigits: 3 });
  const cash = (p: number) =>
    "৳" +
    ((p || 0) / 100).toLocaleString(bn ? "bn-BD" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const reverse = m === 5,
    charge = m === 3,
    full = charge || plan === "post" || plan === "pre";
  const field = (k: keyof typeof v, label: string) => (
    <label>
      {label}
      <input
        inputMode="decimal"
        value={v[k]}
        onChange={(e) => V({ ...v, [k]: e.target.value })}
      />
    </label>
  );
  function calculate() {
    const n = (k: keyof typeof v, max = 1e6, min = 0) => num(v[k], max, min);
    if (
      (charge || plan !== "flat") &&
      v.month
        .trim()
        .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 2534)) !== "2026-06"
    )
      throw Error("month");
    const days =
      m === 1 && (from || to)
        ? (Date.parse(to) - Date.parse(from)) / 86400000
        : charge
          ? 30
          : n("days", 366, 1);
    if (!Number.isInteger(days) || days < 1 || days > 366) throw Error();
    const parts =
      m === 2
        ? items.map((a) => {
            const q = num(a.q, 10000, 1);
            if (!Number.isInteger(q) || !a.name.trim()) throw Error();
            return units(
              num(a.w),
              q,
              num(a.h, 24),
              num(a.d, 366),
              num(a.p, 100),
            );
          })
        : [];
    const base = m === 2 ? n("base") : 0;
    const inputUnits = reverse
      ? 0
      : m === 1
        ? (n("end", 1e9) - n("start", 1e9)) * n("factor", 10000, 0.00001)
        : m === 2
          ? parts.reduce((a, b) => a + b, base)
          : charge
            ? n("used")
            : n("u");
    const opt = full
      ? {
          life,
          load: charge && paid ? 0 : n("load", 80),
          demand: charge && paid ? 0 : n("demand", 10000),
          rent: charge && paid ? 0 : n("rent"),
          vat: n("vat", 100),
          extra: n("debt") + n("fee") + (charge ? 0 : n("extra", 1e6, -1e6)),
          pre: plan === "pre",
        }
      : plan === "flat"
        ? { flat: n("rate", 10000) }
        : { life };
    if (reverse && plan === "flat" && n("rate") === 0)
      return (
        <p role="alert">
          {t(
            "Enter a flat price greater than zero.",
            "শূন্যের বেশি ইউনিট দর দিন।",
          )}
        </p>
      );
    const budget = reverse ? budgetUnits(n("budget"), opt) : undefined;
    if (budget === null)
      return (
        <p role="alert">
          {t(
            "Your fixed charges exceed this budget, even with zero consumption. Check rent, arrears and eligibility.",
            "শূন্য ইউনিটেও নির্ধারিত খরচ বাজেটের বেশি। ভাড়া, বকেয়া ও লাইফলাইন যাচাই করুন।",
          )}
        </p>
      );
    const u = budget?.units ?? inputUnits;
    const b = bill(u, opt);
    const alt =
      m === 4
        ? bill((n("other") * days) / n("period", 366, 1), opt)
        : undefined;
    const fixed = charge && !paid ? n("load", 80) * n("demand") + n("rent") : 0;
    const r = charge
      ? recharge(
          n("amount"),
          n("vat"),
          fixed,
          n("debt") + n("fee"),
          u,
          life,
          n("opening"),
          n("channelFee"),
        )
      : undefined;
    const lines: [string, number][] = r
      ? [
          [t("Opening credit", "আগের জমা"), n("opening") * 100],
          [t("Fee from deposit", "পেমেন্ট ফি"), -n("channelFee") * 100],
          [t("Gross recharge", "রিচার্জ"), n("amount") * 100],
          [t("Included VAT (example)", "ভ্যাট (উদাহরণ)"), -r.tax],
          [t("Monthly fees", "মাসিক চার্জ"), -Math.round(fixed * 100)],
          [
            t("Recoveries", "বকেয়া ও ঋণ"),
            -Math.round((n("debt") + n("fee")) * 100),
          ],
          [t("Rebate", "রেয়াত"), r.rebate],
        ]
      : [
          [t("Energy", "বিদ্যুৎ মূল্য"), b.energy],
          ...(full
            ? ([
                [t("Demand", "ডিমান্ড"), b.demand],
                [t("Meter rent (example)", "মিটার ভাড়া (উদাহরণ)"), b.rent],
                [t("VAT (example)", "ভ্যাট (উদাহরণ)"), b.tax],
                [t("Rebate", "রেয়াত"), -b.rebate],
                [t("Adjustments & dues", "সমন্বয় ও বকেয়া"), b.extra],
              ] as [string, number][])
            : []),
        ];
    const total = r ? r.balance : b.total;
    const rows = lines.map(([l, c]) => l + " " + cash(c));
    const bands = r
      ? []
      : b.rows.map(
          (a) => fmt(a.used) + " × " + cash(a.price) + " = " + cash(a.cost),
        );
    const label = charge
      ? t("Energy balance", "ব্যবহারযোগ্য টাকা")
      : full
        ? t("Estimated bill", "আনুমানিক বিল")
        : t("Energy only", "শুধু বিদ্যুৎ মূল্য");
    const title =
      charge || plan !== "flat"
        ? bn
          ? "এলটি-এ · জুন ২০২৬"
          : tariff.version
        : t("Custom rate", "নিজস্ব দর");
    const details = parts.map(
      (p, i) =>
        items[i].name +
        " · " +
        fmt(p) +
        " kWh (" +
        fmt(u ? (100 * p) / u : 0) +
        "%) · " +
        cash(total - bill(Math.max(0, u - p), opt).total),
    );
    const more = r
      ? [t("Additional units", "অতিরিক্ত ইউনিট") + " " + fmt(r.kwh)]
      : [
          t("Daily", "দৈনিক") +
            " " +
            fmt(u / days) +
            " kWh · " +
            cash(total / days),
          t("Per unit", "প্রতি ইউনিট") + " " + (u ? cash(total / u) : "–"),
          t("365 days at this pace", "এই হারে ৩৬৫ দিন") +
            " " +
            cash((total * 365) / days),
        ];
    if (m === 1)
      more.push(
        t("30-day projection", "৩০ দিনের অনুমান") +
          " " +
          fmt((u * 30) / days) +
          " kWh",
      );
    if (alt)
      more.push(
        t("B normalized", "সমান সময়ে খ") +
          " " +
          fmt(alt.u) +
          " kWh · " +
          cash(alt.total),
        t("Savings A to B", "ক থেকে খ সাশ্রয়") +
          " " +
          cash(total - alt.total) +
          (total > 0
            ? " (" + fmt((100 * (total - alt.total)) / total) + "%)"
            : ""),
      );
    if (budget)
      more.unshift(
        t("Budget left", "অবশিষ্ট বাজেট") + " " + cash(budget.remaining),
        budget.next === null
          ? t("Calculator limit reached", "হিসাবের সীমা শেষ")
          : fmt(u + 1) + " kWh → " + cash(budget.next),
      );
    if (!charge && u >= 1 && u <= 999990) {
      const reduction = Math.min(u, 10);
      more.push(
        fmt(reduction) +
          t(" kWh less saves ", " ইউনিট কমালে সাশ্রয় ") +
          cash(total - bill(u - reduction, opt).total),
      );
    }
    const text = [
      provider + " · " + title,
      label + " " + cash(total),
      ...(full
        ? [
            "VAT " +
              v.vat +
              "% · " +
              (charge && paid
                ? "Monthly fees paid"
                : "Load " +
                  v.load +
                  " kW · Rent " +
                  v.rent +
                  " · Demand " +
                  v.demand),
          ]
        : []),
      "Lifeline " + (life ? "eligible" : "off") + " · Example only",
      charge
        ? t("Month to date ", "চলতি মাসে ") + fmt(u) + " kWh"
        : fmt(u) + " kWh · " + fmt(days) + " " + t("days", "দিন"),
      ...rows,
      ...bands,
      ...details,
      ...more,
    ].join("\n");
    const exportCSV = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          [
            "\ufeff" +
              text
                .split("\n")
                .map(
                  (s) =>
                    '"' +
                    s.replace(/"/g, '""').replace(/^([\s]*[=+@-])/, "'$1") +
                    '"',
                )
                .join("\r\n"),
          ],
          { type: "text/csv" },
        ),
      );
      a.download = "bd-bill.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    async function pdf() {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      const c = document.createElement("canvas");
      c.width = 1200;
      c.height = 1660;
      const g = c.getContext("2d")!;
      const draw = () => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 1200, 1660);
        g.fillStyle = "#102d54";
        g.fillRect(0, 0, 1200, 160);
        g.fillStyle = "white";
        g.font = "bold 46px Arial";
        g.fillText("BD Bill Calculator", 70, 100);
        g.fillStyle = "#102d54";
        g.font = "32px Arial";
      };
      draw();
      let y = 240;
      for (const s of text.split("\n")) {
        if (y > 1550) {
          doc.addImage(c, "PNG", 0, 0, 210, 291);
          doc.addPage();
          draw();
          y = 240;
        }
        g.fillText(s, 70, y, 1060);
        y += 64;
      }
      doc.addImage(c, "PNG", 0, 0, 210, 291);
      doc.save("bd-bill.pdf");
    }
    let difference = "";
    if (m === 0 && plan === "post" && v.printed.trim()) {
      try {
        const delta = Math.round(n("printed") * 100) - total;
        difference =
          delta === 0
            ? t("The totals match.", "মোট বিল মিলে গেছে।")
            : cash(Math.abs(delta)) +
              " " +
              (delta > 0
                ? t(
                    "above this estimate. Check prior dues, rent and late fees.",
                    "বেশি। বকেয়া, ভাড়া ও জরিমানা দেখুন।",
                  )
                : t(
                    "below this estimate. Check credits, exemptions and load.",
                    "কম। ছাড়, মওকুফ ও লোড দেখুন।",
                  ));
      } catch {
        difference = t("Enter a valid amount in taka.", "সঠিক টাকার অঙ্ক লিখুন।");
      }
    }
    return {
      summary: (
        <a href="#estimate" className="phoneResult">
          <span>{budget ? t("Within budget", "বাজেটের মধ্যে") : label}</span>
          <b>{budget ? fmt(u) + " kWh" : cash(total)} ↓</b>
        </a>
      ),
      difference,
      body: (
        <>
          <div id="estimate" className="darkpanel">
            <small>
              {budget
                ? t("Whole units within budget", "বাজেটের মধ্যে পূর্ণ ইউনিট")
                : label}{" "}
              · {provider}
            </small>
            <strong aria-live="polite">
              {budget ? fmt(u) + " kWh" : cash(total)}
            </strong>
            <p>
              {budget ? cash(total) : fmt(r ? r.kwh : u) + " kWh"}{" "}
              {charge ? t("additional", "অতিরিক্ত") : ""} · {title}
            </p>
            {!charge && (
              <div className="flex rounded-full overflow-hidden h-3">
                {lines.map(([l, c], i) => (
                  <span
                    key={l}
                    title={l + " " + cash(c)}
                    style={{
                      flex: Math.max(0, c),
                      background: [
                        "#6be8ba",
                        "#a9bffa",
                        "#facc55",
                        "#69cffa",
                        "#fff",
                        "#ffa097",
                      ][i],
                    }}
                  />
                ))}
              </div>
            )}
            {lines
              .filter(([, c], i) => i === 0 || c !== 0)
              .map(([l, c]) => (
                <div className="line" key={l}>
                  <span>{l}</span>
                  <b>{cash(c)}</b>
                </div>
              ))}
            {bands.length > 0 && (
              <details>
                <summary>{t("Slab breakdown", "ধাপ অনুযায়ী হিসাব")}</summary>
                {bands.map((s, i) => (
                  <div key={s + i}>
                    {s}
                    <meter aria-label={s} value={b.rows[i].used} max={u} />
                  </div>
                ))}
              </details>
            )}
            {details.length > 0 && (
              <p>
                {t(
                  "Share of usage and bill difference if removed",
                  "ব্যবহারের ভাগ ও বাদ দিলে সাশ্রয়",
                )}
              </p>
            )}
            {details.map((s, i) => (
              <div key={i}>
                {s}
                <meter aria-label={s} value={parts[i]} max={u || 1} />
              </div>
            ))}
            {alt &&
              [total, alt.total].map((c, i) => (
                <div key={i}>
                  {i ? "B" : "A"} {cash(c)}
                  <meter
                    aria-label={cash(c)}
                    max={Math.max(total, alt.total, 1)}
                    value={Math.max(0, c)}
                  />
                </div>
              ))}
            <div className="insightRows">
              {more.map((s) => (
                <div key={s}>{s}</div>
              ))}
            </div>
          </div>
          <div className="actions">
            <button onClick={pdf}>
              <Download />
              PDF
            </button>
            <button onClick={exportCSV}>CSV</button>
            <button onClick={() => print()}>
              <Printer />
              {t("Print", "প্রিন্ট")}
            </button>
            <button
              onClick={() => {
                try {
                  const a = [{ text, total }, ...saved].slice(0, 10);
                  localStorage.bdb = JSON.stringify(a);
                  S(a);
                  N(t("Saved", "সংরক্ষিত"));
                } catch {
                  N(t("Storage unavailable", "সংরক্ষণ সম্ভব হয়নি"));
                }
              }}
            >
              <Bookmark />
              {t("Save", "রাখুন")}
            </button>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text);
                  N(t("Copied", "কপি হয়েছে"));
                } catch {
                  N(text);
                }
              }}
            >
              <Copy />
              {t("Copy", "কপি")}
            </button>
            <button
              onClick={() =>
                navigator.share
                  ? navigator.share({ text }).catch(() => {})
                  : N(text)
              }
            >
              <Share2 />
              {t("Share", "শেয়ার")}
            </button>
          </div>
          {!!saved.length && (
            <details>
              <summary>
                <History /> {t("Saved estimates", "আগের হিসাব")} ({saved.length}
                )
              </summary>
              {saved.map((a, i) => (
                <div key={i}>
                  <p className="whitespace-pre-line">{a.text}</p>
                  {t(
                    "Current minus saved",
                    "বর্তমান থেকে আগের হিসাব বাদ দিলে",
                  )}{" "}
                  {cash(total - a.total)}
                </div>
              ))}
            </details>
          )}
        </>
      ),
    };
  }
  let result;
  try {
    const output = calculate();
    result =
      "body" in output
        ? output
        : { body: output, summary: null, difference: "" };
  } catch {
    result = {
      summary: null,
      difference: "",
      body: (
        <p role="alert">
          {t(
            "Check every field including month (2026-06 only). Use positive billing days, valid dates, a non-decreasing reading and up to 1,000,000 units. Hours must be 0 to 24 and percentages 0 to 100.",
            "ঘরগুলো পরীক্ষা করুন। মাস শুধু 2026-06। দিন ১ থেকে ৩৬৬, ঘণ্টা ০ থেকে ২৪ ও শতাংশ ০ থেকে ১০০ দিন। বর্তমান রিডিং আগের চেয়ে কম হতে পারবে না।",
          )}
        </p>
      ),
    };
  }
  return (
    <>
      <section id="calculator" className="panel" tabIndex={-1}>
        <div className="tabs">
          {[Zap, Gauge, Plug, BatteryCharging, ArrowLeftRight, Wallet].map(
            (Icon, i) => (
              <button
                key={i}
                aria-pressed={i === m}
                onClick={() => {
                  M(i);
                  N("");
                }}
              >
                <Icon />
                {bn
                  ? ["ইউনিট", "রিডিং", "যন্ত্র", "রিচার্জ", "তুলনা", "বাজেট"][i]
                  : modes[i]}
              </button>
            ),
          )}
        </div>
        <div className="split">
          <div className="inputs">
            <div className="line">
              <h2>
                {reverse
                  ? t("Taka to units", "টাকা থেকে ইউনিট")
                  : t("Usage details", "ব্যবহারের তথ্য")}
              </h2>
              <button
                onClick={() => {
                  V(initial);
                  I([sample]);
                  M(mode);
                  P("post");
                  L(true);
                  D(false);
                  F("");
                  T("");
                  A(providers[0]);
                  N("");
                }}
              >
                <RotateCcw />
                {t("Reset", "মুছুন")}
              </button>
            </div>
            {(m === 0 || reverse) && (
              <div className="unitEntry">
                {reverse
                  ? field("budget", t("Monthly budget (৳)", "মাসিক বাজেট (৳)"))
                  : field("u", t("Monthly units (kWh)", "মাসিক ইউনিট"))}
                <div className="chips">
                  {(reverse
                    ? [500, 1000, 1500, 2000, 3000]
                    : [50, 100, 200, 300, 500]
                  ).map((x) => (
                    <button
                      key={x}
                      aria-pressed={String(x) === (reverse ? v.budget : v.u)}
                      onClick={() =>
                        V({ ...v, [reverse ? "budget" : "u"]: String(x) })
                      }
                    >
                      {reverse ? "৳" : ""}
                      {fmt(x)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {result.summary}
            <div className="fields">
              <label>
                {t("Distributor", "বিতরণ সংস্থা")}
                <select value={provider} onChange={(e) => A(e.target.value)}>
                  {providers.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              {!charge && (
                <label>
                  {t("Calculation method", "হিসাবের ধরন")}
                  <select value={plan} onChange={(e) => P(e.target.value)}>
                    {["post", "pre", "energy", "flat"].map((x, i) => (
                      <option key={x} value={x}>
                        {bn
                          ? [
                              "পোস্টপেইড",
                              "প্রিপেইড মাসিক",
                              "শুধু ইউনিট",
                              "নিজস্ব দর",
                            ][i]
                          : [
                              "Residential · Postpaid",
                              "Residential · Prepaid month",
                              "Residential · Energy only",
                              "Custom flat · Any category",
                            ][i]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {m === 1 ? (
                <>
                  {field("start", t("Previous reading", "আগের রিডিং"))}
                  {field("end", t("Current reading", "বর্তমান রিডিং"))}
                  <label>
                    {t("From", "শুরু")}
                    <input
                      type="date"
                      value={from}
                      onChange={(e) => F(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("To", "শেষ")}
                    <input
                      type="date"
                      value={to}
                      onChange={(e) => T(e.target.value)}
                    />
                  </label>
                  {field("factor", t("Multiplier", "গুণক"))}
                </>
              ) : m === 2 ? (
                field("base", t("Other home kWh", "অন্য ব্যবহার"))
              ) : charge ? (
                <>
                  {field("amount", t("Recharge (৳)", "রিচার্জ (৳)"))}
                  {field("used", t("Month so far (kWh)", "এ মাসে ব্যবহৃত ইউনিট"))}
                </>
              ) : (
                m === 4 && field("u", t("Monthly units (kWh)", "মাসিক ইউনিট"))
              )}
              {!charge &&
                (m !== 1 || (!from && !to)) &&
                field("days", t("Billing days", "বিলের দিন"))}
              {m === 0 &&
                plan === "post" &&
                field(
                  "printed",
                  t("Printed bill (৳, optional)", "বিলের টাকা (ঐচ্ছিক)"),
                )}
              {m === 4 && (
                <>
                  {field("other", t("B · Units", "খ · ইউনিট"))}
                  {field("period", t("B · Days", "খ · দিন"))}
                </>
              )}
              {!charge &&
                plan === "flat" &&
                field("rate", t("৳ per unit", "প্রতি ইউনিট ৳"))}
            </div>
            {result.difference && (
              <div role="status" className="checkDifference">
                {result.difference}
              </div>
            )}
            {m === 2 && (
              <>
                <p>
                  {t(
                    "Search an illustrative preset or type a name. Edit all values to match your measurements.",
                    "উদাহরণ বাছুন বা নাম লিখুন। মাপ অনুযায়ী মান বদলান।",
                  )}
                </p>
                <datalist id="devices">
                  {Object.keys(devices).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </datalist>
                {items.map((a, i) => (
                  <fieldset key={i}>
                    <legend>{i + 1}</legend>
                    <div className="fields">
                      {(Object.keys(a) as (keyof typeof a)[]).map((k, j) => (
                        <label key={k}>
                          {bn
                            ? [
                                "যন্ত্র",
                                "ওয়াট",
                                "সংখ্যা",
                                "ঘণ্টা/দিন",
                                "দিন",
                                "চালু %",
                              ][j]
                            : [
                                "Appliance",
                                "Watts",
                                "Quantity",
                                "Hours/day",
                                "Days used",
                                "Duty %",
                              ][j]}
                          <input
                            list={j ? undefined : "devices"}
                            maxLength={40}
                            value={a[k]}
                            onChange={(e) => {
                              const x = e.target.value;
                              I(
                                items.map((b, z) =>
                                  i === z
                                    ? {
                                        ...b,
                                        ...(!j && Object.hasOwn(devices, x)
                                          ? { w: String(devices[x]) }
                                          : {}),
                                        [k]: x,
                                      }
                                    : b,
                                ),
                              );
                            }}
                          />
                        </label>
                      ))}
                    </div>
                    <button onClick={() => I([...items, a])}>
                      {t("Duplicate", "নকল")}
                    </button>
                    <button onClick={() => I(items.filter((_, z) => i !== z))}>
                      {t("Remove", "বাদ দিন")}
                    </button>
                  </fieldset>
                ))}
                <button onClick={() => I([...items, sample])}>
                  + {t("Add appliance", "যন্ত্র যোগ")}
                </button>
              </>
            )}
            {charge && (
              <label>
                <input
                  type="checkbox"
                  checked={paid}
                  onChange={() => D(!paid)}
                />
                {t("Monthly fees already deducted", "মাসিক চার্জ কাটা হয়েছে")}
              </label>
            )}
            {full && (
              <div className="fields">
                {(!charge || !paid) && (
                  <>
                    {field(
                      "load",
                      t("Sanctioned load (kW)", "অনুমোদিত লোড (কিলোওয়াট)"),
                    )}
                    {field(
                      "rent",
                      t(
                        "Meter rent (৳, example, use your bill)",
                        "মিটার ভাড়া (৳, উদাহরণ, বিল দেখুন)",
                      ),
                    )}
                    {field("demand", t("Demand (৳/kW)", "ডিমান্ড (৳/কিলোওয়াট)"))}
                  </>
                )}
                {field(
                  "vat",
                  t("VAT (%, example)", "ভ্যাট (%, উদাহরণ)"),
                )}
              </div>
            )}
            {full && (!charge || !paid) && (
              <div className="rentPresets">
                <span>
                  {t(
                    "Meter rent example (opt-in, default ৳0):",
                    "মিটার ভাড়ার উদাহরণ (নিজে বাছুন, শুরুতে ৳০):",
                  )}
                </span>
                <div className="chips">
                  {[0, 40, 250].map((x) => (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={v.rent === String(x)}
                      onClick={() => V({ ...v, rent: String(x) })}
                    >
                      ৳{fmt(x)}
                    </button>
                  ))}
                </div>
                <p>
                  {t(
                    "VAT 5% and these rent amounts are editable examples, not verified for every distributor or meter. Use the rent and VAT printed on your bill or receipt; leave rent at ৳0 if none is charged.",
                    "৫% ভ্যাট ও এই ভাড়ার অঙ্ক সম্পাদনাযোগ্য উদাহরণ, সব সংস্থা বা মিটারের জন্য যাচাই করা নয়। বিল বা রসিদে ছাপা ভাড়া ও ভ্যাট ব্যবহার করুন; ভাড়া না থাকলে ৳০ রাখুন।",
                  )}
                </p>
              </div>
            )}
            {(charge || plan !== "flat") && (
              <label>
                <input
                  type="checkbox"
                  checked={life}
                  onChange={() => L(!life)}
                />
                {t(
                  "Eligible for lifeline up to 50 units",
                  "৫০ ইউনিট পর্যন্ত লাইফলাইন প্রযোজ্য",
                )}
              </label>
            )}
            {full && (
              <details open={charge}>
                <summary>
                  {t("Arrears and adjustments", "বকেয়া ও সমন্বয়")}
                </summary>
                <div className="fields">
                  {field("debt", t("Arrears (৳)", "বকেয়া"))}
                  {field(
                    "fee",
                    charge
                      ? t("Emergency credit (৳)", "জরুরি ঋণ")
                      : t("Late fee (৳)", "জরিমানা"),
                  )}
                  {charge && (
                    <>
                      {field("opening", t("Opening credit ৳", "আগের জমা"))}
                      {field(
                        "channelFee",
                        t("Channel fee taken from deposit ৳", "জমা থেকে ফি"),
                      )}
                    </>
                  )}
                  {!charge && field("extra", t("Other ± ৳", "অন্যান্য ± ৳"))}
                </div>
              </details>
            )}
            {(charge || plan !== "flat") && (
              <details>
                <summary>
                  {t(
                    "Example terms · June 2026 LT-A",
                    "উদাহরণ · জুন ২০২৬ এলটি-এ",
                  )}
                </summary>
                {field(
                  "month",
                  t(
                    "Billing month (only 2026-06 verified)",
                    "বিলের মাস (শুধু 2026-06)",
                  ),
                )}
                <p>
                  {t(
                    "VAT, rent and payment deductions are examples. Enter zero VAT if accounted for separately. Confirm channel fees with your receipt. No token is issued.",
                    "ভ্যাট, ভাড়া ও ফি উদাহরণ। ভ্যাট আলাদা হলে শূন্য দিন। রসিদ দেখুন।",
                  )}
                </p>
                <p>
                  {t(
                    "Tariff: residential LT-A from June 2026, documents checked 22 December 2026. No newer retail order was found in that check, so any later change is unverified here, confirm with your distributor.",
                    "দর: জুন ২০২৬ থেকে আবাসিক এলটি-এ, নথি যাচাই ২২ ডিসেম্বর ২০২৬। ওই যাচাইয়ে নতুন খুচরা আদেশ পাওয়া যায়নি, তাই পরের কোনো পরিবর্তন এখানে যাচাই করা নয়, সংস্থার কাছে মিলিয়ে নিন।",
                  )}
                </p>
              </details>
            )}
            <p>
              {reverse
                ? t(
                    "Enter the amount available for one month. We find the largest whole-unit bill you can afford, including the charges selected above. For a meter top-up, choose Recharge.",
                    "এক মাসের বাজেট দিন। নির্ধারিত চার্জসহ সর্বোচ্চ কত পূর্ণ ইউনিট ব্যবহার করা যায় তা দেখুন। প্রিপেইড টাকা ভরতে রিচার্জ বেছে নিন।",
                  )
                : charge
                  ? t(
                      "VAT is included in the deposit. Set demand to zero if waived. A negative balance is a shortfall. Meter timing and recoveries may differ.",
                      "রিচার্জে ভ্যাট অন্তর্ভুক্ত। ডিমান্ড মওকুফ হলে শূন্য দিন। ঋণাত্মক মান ঘাটতি।",
                    )
                  : t(
                      "Results update as you type. Use one billing month. Check rent and eligibility on your statement.",
                      "এক মাসের তথ্য দিন। বিল দেখে ভাড়া ও লাইফলাইন যাচাই করুন। ফল স্বয়ংক্রিয়ভাবে বদলায়।",
                    )}
            </p>
            <a href={bn ? (home ? "#rates" : "/bn#rates") : "/methodology"}>
              {t("How we calculate", "হিসাবের নিয়ম")} →
            </a>
          </div>
          <div>
            {result.body}
            <p role="status" className="whitespace-pre-line">
              {note}
            </p>
          </div>
        </div>
      </section>
      {home && (
        <section className="lookup" id="bill-examples">
          <div>
            <small>
              <Activity /> {t("MONTHLY BILL GUIDE", "মাসিক বিলের উদাহরণ")}
            </small>
            <h2>
              {t(
                "What will 100, 200 or 300 units cost?",
                "১০০, ২০০ বা ৩০০ ইউনিটের বিল কত?",
              )}
            </h2>
            <p>
              {t(
                "Compare energy alone with the full residential bill. These examples use 2 kW, 5% VAT, no rent or arrears and lifeline eligibility. Select a row to load those settings.",
                "২ কিলোওয়াট লোড, ৫% ভ্যাট, লাইফলাইন সুবিধা এবং ভাড়া ও বকেয়া ছাড়া এই হিসাব। সংশ্লিষ্ট মান বসাতে ইউনিট বেছে নিন।",
              )}
            </p>
            <div className="tipBox">
              <b>
                {t(
                  "Why does the bill jump at 51 units?",
                  "৫১ ইউনিটে বিল কেন বেড়ে যায়?",
                )}
              </b>
              <p>
                {t(
                  "At 51 units the regular price applies from unit one, so every unit is repriced. Demand is charged at 50 units too; it does not return at 51. The jump is that repricing plus VAT on the higher subtotal.",
                  "৫১ ইউনিটে প্রথম ইউনিট থেকেই সাধারণ দর প্রযোজ্য, তাই প্রতি ইউনিটের দাম নতুন করে ধরা হয়। ৫০ ইউনিটেও ডিমান্ড চার্জ থাকে; ৫১-তে তা ফিরে আসে না। লাফটি এই পুনর্মূল্যায়ন ও বেশি উপমোটের উপর ভ্যাট।",
                )}
              </p>
              <button
                onClick={() => {
                  M(5);
                  P("post");
                  V(initial);
                  L(true);
                  N("");
                  document.getElementById("calculator")?.focus();
                }}
              >
                <Wallet />
                {t("Find units from a budget", "বাজেট থেকে ইউনিট দেখুন")} →
              </button>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>{t("Units", "ইউনিট")}</th>
                <th>{t("Energy", "বিদ্যুৎ মূল্য")}</th>
                <th>{t("Bill with VAT", "ভ্যাটসহ বিল")}</th>
              </tr>
            </thead>
            <tbody>
              {[50, 51, 75, 100, 150, 200, 300, 400, 500, 600, 700].map((x) => {
                const invoice = bill(x, { load: 2, vat: tariff.vat });
                return (
                  <tr key={x}>
                    <td>
                      <button
                        aria-label={
                          t("Calculate ", "হিসাব করুন ") + fmt(x) + " kWh"
                        }
                        onClick={() => {
                          M(0);
                          P("post");
                          L(true);
                          V({ ...initial, u: String(x) });
                          N("");
                          document.getElementById("calculator")?.focus();
                        }}
                      >
                        {fmt(x)} <ArrowUpRight />
                      </button>
                    </td>
                    <td>{cash(invoice.energy)}</td>
                    <td>{cash(invoice.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
