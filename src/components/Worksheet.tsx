"use client";
import { useState } from "react";
import { version, bill, num, recharge, tariff } from "../lib/engine";
type Values = number[];
type Exercise = [string, string, Values, (x: Values) => string];
const k = (x: number) => Number(x.toFixed(3)) + " kWh";
const tk = (p: number) => "৳" + (p / 100).toFixed(2);
function cost(base: number, add: number) {
  return (
    k(add) +
    " · " +
    tk(bill(base + add).energy - bill(base).energy) +
    " added to energy at " +
    k(base) +
    " baseline"
  );
}
const exercises: Record<string, Exercise> = {
  "shared-meter-reconciliation": [
    "Reconcile rooms",
    "Main kWh|Room A|Room B|Common kWh",
    [320, 120, 160, 25],
    ([a, b, c, d]) =>
      k(a - b - c - d) +
      " unexplained. A negative gap means allocated readings exceed the main meter.",
  ],
  "pbs-first-bill": [
    "Find your portion",
    "Opening|Handover|Closing",
    [1000, 1040, 1100],
    ([a, b, c]) => {
      if (a > b || b > c || a === c) throw Error();
      return (
        k(c - b) +
        " after handover · " +
        tk(Math.round((bill(c - a).energy * (c - b)) / (c - a))) +
        " proportional share of main energy"
      );
    },
  ],
  "connection-load-list": [
    "Inventory input power",
    "Fan count|Fan W|Heater W",
    [4, 75, 1000],
    ([a, b, c]) => {
      if (!Number.isInteger(a)) throw Error();
      return (a * b + c) / 1000 + " kW connected in this list";
    },
  ],
  "irrigation-pump-account": [
    "LT-B subtotal",
    "Pump kWh|Sanctioned kW",
    [450, 5],
    ([a, b]) => {
      if (b > 80) throw Error();
      const r = version.classes.find((x) => x.id === "LT-B")!;
      return (
        tk(
          bill(a, { load: b, demand: r.demand, flat: r.prices[0] / 100 }).total,
        ) + " before tax and other fees"
      );
    },
  ],
  "shop-registers": [
    "LT-E energy comparison",
    "Off-peak kWh|Peak kWh",
    [140, 60],
    ([a, b]) => {
      const [f, o, p] = version.classes.find((x) => x.id === "LT-E")!.prices;
      return (
        tk(Math.round(a * o) + Math.round(b * p)) +
        " timed · " +
        tk(Math.round((a + b) * f)) +
        " flat"
      );
    },
  ],
  "business-energy-audit-bangladesh": [
    "Price the closed hours",
    "Closing kWh|Opening kWh|Comparable nights|Contract flat ৳/kWh",
    [5160, 5163, 26, 10],
    ([a, b, c, d]) => {
      if (b < a) throw Error();
      return (
        k((b - a) * c) +
        " · " +
        tk(bill((b - a) * c, { flat: d }).energy) +
        " before other charges"
      );
    },
  ],
  "electricity-bill-analysis-guide": [
    "Find the unexplained balance",
    "Units|Load kW|Rent ৳|Printed total ৳",
    [250, 3, 0, 2389.9],
    ([u, load, rent, total]) =>
      tk(total * 100 - bill(u, { load, rent, vat: tariff.vat }).total) +
      " difference after modeled VAT",
  ],
  "energy-efficient-appliances-bangladesh": [
    "Compare yearly labels",
    "Current kWh/year|Alternative kWh/year|Other monthly kWh|Price premium ৳",
    [240, 180, 150, 3000],
    ([a, b, c, d]) => {
      const save = bill(c + a / 12).energy - bill(c + b / 12).energy;
      return (
        tk(save) +
        " per month saved · " +
        (save > 0
          ? ((100 * d) / save).toFixed(1) + " months to recover premium"
          : "no positive saving")
      );
    },
  ],
  "kitchen-energy-efficiency-tips": [
    "Price the warm setting",
    "Cooking W|Cook minutes|Warm W|Hold minutes|Batches/month",
    [700, 60, 60, 240, 30],
    ([a, b, c, d, e]) =>
      k((a * b * e) / 60000) +
      " cooking + " +
      k((c * d * e) / 60000) +
      " warming",
  ],
  "load-shedding-management-guide": [
    "Separate delivered energy and losses",
    "Wh per day|Days|Round-trip efficiency %",
    [400, 30, 80],
    ([a, b, c]) =>
      k((a * b) / 10 / c) +
      " from wall · " +
      k(((a * b) / 1000) * (100 / c - 1)) +
      " lost",
  ],
  "reduce-electricity-bill-bangladesh-40-percent": [
    "Check the remaining target",
    "Monthly units|Target %|Watts avoided|Hours daily",
    [250, 40, 200, 5],
    ([a, b, c, d]) =>
      k(Math.max(0, (a * b) / 100 - c * d * 0.03)) +
      " still to find in a 30-day month",
  ],
  "seasonal-energy-management-bangladesh": [
    "Remove the calendar effect",
    "Earlier units|Earlier days|Later units|Later days",
    [280, 28, 310, 31],
    ([a, b, c, d]) =>
      k(c - (a * d) / b) + " change after matching the later period",
  ],
  "smart-ac-usage-bangladesh-summer": [
    "Price the last hours",
    "Usual W|Reduced W|Hours changed|Nights",
    [900, 300, 2, 30],
    ([a, b, c, d]) => k(((a - b) * c * d) / 1000) + " avoided",
  ],
  "smart-home-technology-bangladesh": [
    "Find standby break-even",
    "Idle watts|Controller watts|Hours off daily",
    [10, 1, 12],
    ([a, b, c]) =>
      k((a * c - 24 * b) * 0.03) +
      " net saving over 30 days · " +
      ((24 * b) / a).toFixed(2) +
      " off hours/day to break even",
  ],
  "solar-panel-guide-bangladesh-homes": [
    "Estimate direct solar use",
    "Old monthly imports|Generation kWh|Direct use kWh",
    [300, 150, 90],
    ([a, b, c]) => {
      if (c > Math.min(a, b)) throw Error();
      return (
        k(a - c) +
        " imports · " +
        k(b - c) +
        " surplus · " +
        tk(bill(a).energy - bill(a - c).energy) +
        " avoided before export credits"
      );
    },
  ],
  "lifeline-threshold": [
    "Test one more unit",
    "Starting units|Load kW|Rent ৳",
    [50, 2, 0],
    ([u, load, rent]) => {
      const opts = { load, rent, vat: tariff.vat };
      return (
        tk(bill(u + 1, opts).total - bill(u, opts).total) +
        " change including demand and VAT if eligible"
      );
    },
  ],
  "residential-slab-calculation": [
    "Trace your bands",
    "Monthly kWh",
    [312],
    ([u]) =>
      bill(u)
        .rows.map((r) => k(r.used) + " × " + tk(r.price) + " = " + tk(r.cost))
        .join(" + ") || "No usage",
  ],
  "hundred-unit-budget": [
    "Find the last affordable whole unit",
    "Budget ৳|Load kW|Rent ৳",
    [3000, 2, 40],
    ([a, load, rent]) => {
      let l = -1,
        h = 1e6 + 1;
      while (h - l > 1) {
        const i = Math.floor((h + l) / 2);
        if (bill(i, { load, rent, vat: tariff.vat }).total <= a * 100) l = i;
        else h = i;
      }
      return l < 0
        ? "Fees exceed budget"
        : k(l) + " including modeled VAT and lifeline eligibility";
    },
  ],
  "demand-charge-vat": [
    "Recover the taxable base",
    "Printed VAT ৳|Tax %|Expected base ৳",
    [34.55, 5, 731],
    ([a, b, c]) =>
      tk((a * 10000) / b) +
      " implied base · " +
      tk(c * 100 - (a * 10000) / b) +
      " below expectation",
  ],
  "prepaid-first-recharge": [
    "Price the next vend",
    "Deposit ৳|Unpaid fees ৳|Recovery ৳|Month to date kWh",
    [1000, 124, 0, 100],
    ([a, b, c, d]) => {
      const r = recharge(a, tariff.vat, b, c, d, true);
      return (
        tk(r.balance) +
        " available · " +
        k(r.kwh) +
        " additional at reference VAT"
      );
    },
  ],
  "prepaid-versus-postpaid": [
    "Reconcile a balance",
    "Opening ৳|Net credits ৳|Closing ৳",
    [200, 1400, 350],
    ([a, b, c]) => tk((a + b - c) * 100) + " implied debit",
  ],
  "unexpected-bill-increase": [
    "Convert the excess to watts",
    "Extra units|Days|Hours daily",
    [90, 30, 2],
    ([a, b, c]) =>
      ((1000 * a) / b / c).toFixed(1) + " W during the selected window",
  ],
  "meter-reading-multiplier": [
    "Join two meter intervals",
    "Old difference|Old factor|New difference|New factor",
    [28, 2, 74, 1],
    ([a, b, c, d]) => k(a * b + c * d) + " combined",
  ],
  "watts-kwh": [
    "Budget powered minutes",
    "Allowed units|Input W|Days",
    [30, 1500, 30],
    ([a, b, c]) => ((a * 60000) / b / c).toFixed(1) + " device minutes daily",
  ],
  "one-ton-ac": [
    "Remove unrelated consumption",
    "Overnight units|Other overnight kWh|Nights|Home without cooling kWh",
    [6.2, 1.4, 30, 120],
    ([a, b, c, d]) => {
      if (a < b) throw Error();
      return cost(d, (a - b) * c);
    },
  ],
  "ac-size-comparison": [
    "Match a session budget",
    "Energy target kWh|Running kW",
    [6, 1.3],
    ([a, b]) => Math.floor((60 * a) / b) + " minutes at constant input",
  ],
  "inverter-ac-profile": [
    "Build a two-stage session",
    "First kW|Initial hours|Later kW|Later hours|Nights",
    [1.3, 2, 0.4, 6, 30],
    ([a, b, c, d, e]) => k((a * b + c * d) * e) + " cooling",
  ],
  "fridge-duty-cycle": [
    "Project a measured interval",
    "Measured units|Measured days|Other monthly kWh",
    [8.4, 7, 170],
    ([a, b, c]) => cost(c, (a * 30) / b),
  ],
  "ceiling-fan-hours": [
    "Rank a room",
    "Current watts|Replacement watts|Hours daily|Fans",
    [75, 35, 12, 1],
    ([a, b, c, d]) => k((a - b) * c * d * 0.03) + " avoided over 30 days",
  ],
  "led-lighting": [
    "Price a lighting retrofit",
    "Existing monthly kWh|Watts saved per lamp|Lamps|Hours daily",
    [220, 51, 4, 5],
    ([a, b, c, d]) =>
      tk(bill(a).energy - bill(a - b * c * d * 0.03).energy) +
      " saved over 30 days",
  ],
  "gaming-pc": [
    "Separate gaming and work",
    "Work watts|Work hours/month|Gaming watts|Gaming hours/month",
    [120, 150, 400, 60],
    ([a, b, c, d]) => k((a * b + c * d) / 1000) + " combined",
  ],
  "laptop-charging": [
    "Add a desk accessory",
    "Laptop W|Display W|Desk hours/month",
    [30, 18, 150],
    ([a, b, c]) =>
      k((a * c) / 1000) +
      " laptop · " +
      k(((a + b) * c) / 1000) +
      " whole desk",
  ],
  "router-ont": [
    "Price the connected pair",
    "Router W|Terminal W|Operating hours|Other home kWh",
    [10, 7, 720, 200],
    ([a, b, c, d]) => cost(d, ((a + b) * c) / 1000),
  ],
  "washing-machine": [
    "Compare laundry programmes",
    "Monthly kg|Cycle kWh|Kg per load|Alternative kWh|Alternative kg/load",
    [60, 0.75, 5, 0.6, 3],
    ([a, b, c, d, e]) =>
      k(Math.ceil(a / c) * b) +
      " versus " +
      k(Math.ceil(a / e) * d) +
      " with whole cycles",
  ],
  "water-pump": [
    "Track tank fills",
    "Pump W|Minutes per fill|Fills/month|Litres per fill",
    [750, 40, 60, 1000],
    ([a, b, c, d]) =>
      k((a * b * c) / 60000) +
      " total · " +
      k((a * b) / 60 / d) +
      " per 1,000 litres",
  ],
  "water-heater": [
    "Apply the thermostat fraction",
    "Watts|Hours daily|Active %|Other monthly kWh",
    [1000, 2, 60, 190],
    ([a, b, c, d]) => cost(d, (a * b * 0.03 * c) / 100),
  ],
  "ips-backup": [
    "Budget the next outage",
    "Usable output Wh|First load W|First hours|Next load W",
    [480, 120, 3, 60],
    ([a, b, c, d]) =>
      (Math.max(0, a - b * c) / d).toFixed(2) + " hours left before recharge",
  ],
  "solar-net-import": [
    "Apply available credits",
    "Import kWh|Export kWh|Usable credit kWh",
    [500, 350, 40],
    ([a, b, c]) =>
      k(Math.max(0, a - b - c)) +
      " remaining imports · " +
      k(Math.max(0, b + c - a)) +
      " excess for settlement review",
  ],
  "family-budget": [
    "Set the remaining daily allowance",
    "Target units|Used units|Reserved units|Days remaining",
    [210, 120, 10, 15],
    ([a, b, c, d]) => k((a - b - c) / d) + " per day after reserve",
  ],
  "night-baseload": [
    "Project a quiet interval",
    "Reading change kWh|Observation hours|Hours repeated daily",
    [0.3, 6, 24],
    ([a, b, c]) =>
      ((a * 1000) / b).toFixed(1) +
      " W mean · " +
      k((a / b) * c * 30) +
      " over 30 days",
  ],
};
export default function Worksheet({ slug }: { slug: string }) {
  const [title, labels, start, solve] = exercises[slug];
  const [values, set] = useState(start.map(String));
  let result;
  try {
    const numbers = values.map((s, i) => {
      const l = labels.split("|")[i];
      return num(
        s,
        l.includes("%")
          ? 100
          : /hours daily|hours off daily|hours repeated daily/i.test(l)
            ? 24
            : 1e6,
        /efficiency/i.test(l) ? 0.01 : 0,
      );
    });
    result = solve(numbers);
    if (/NaN|Infinity|∞/.test(result)) throw Error();
  } catch {
    result = "Check your figures, positive divisors and the units shown.";
  }
  return (
    <section className="panel pad">
      <h3>{title}</h3>
      <div className="fields">
        {labels.split("|").map((l, i) => (
          <label key={l}>
            {l}
            <input
              inputMode="decimal"
              value={values[i]}
              onChange={(e) =>
                set(values.map((v, j) => (i === j ? e.target.value : v)))
              }
            />
          </label>
        ))}
      </div>
      <b aria-live="polite">{result}</b>
      <p>
        Editable illustration. Residential energy examples assume lifeline
        eligibility. Fees are included only where stated.
      </p>
      <button onClick={() => set(start.map(String))}>Restore example</button>
    </section>
  );
}
