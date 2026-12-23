"use client";
import { useState } from "react";
import {
  ask,
  search,
  findDistributor,
  getSources,
  getComplaintRoute,
  getConnectionChecklist,
  compareBills,
  estimateBill,
  getTariff,
  normalize,
} from "../lib/guide";
import { bill, num, units, version, providers } from "../lib/engine";
import contacts from "../../data/client/contacts.json";
import districts from "../../data/client/geography.json";
import groups from "../../data/client/distributors.json";
import pbs from "../../data/client/pbs.json";
import examples from "../../data/client/examples.json";
import type { ReactNode } from "react";
const cash = (n: number) => "৳" + (n / 100).toFixed(2);
const math = (u: number, life = true) =>
  bill(u, { life })
    .rows.map((r) => r.used + " × " + cash(r.price))
    .join(" + ") || "0";
function attempt(calc: () => ReactNode) {
  try {
    return calc();
  } catch {
    return (
      <p role="alert">
        Check the values and billing month. তথ্য ও মাস মিলিয়ে নিন।
      </p>
    );
  }
}
function input(
  label: string,
  value: string,
  set: (s: string) => void,
  decimal = false,
) {
  return (
    <label>
      {label}
      <input
        value={value}
        inputMode={decimal ? "decimal" : "text"}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function pick(
  label: string,
  value: string,
  set: (s: string) => void,
  items: string[],
) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export function Cite({ ids }: { ids: string[] }) {
  return (
    <div className="links">
      {getSources(ids).map((s) => (
        <a key={s.id} href={s.original_url}>
          {s.title_en} ↗
        </a>
      ))}
    </div>
  );
}
export function Assistant({ bn = false }) {
  const [q, Q] = useState(""),
    [sent, S] = useState("");
  // In-page Bangla mode sets <html lang="bn">; answer in Bangla then even
  // when the question was typed in English.
  const bnMode =
    bn ||
    (typeof document !== "undefined" &&
      document.documentElement.lang === "bn");
  const result = sent ? ask(sent, bnMode) : null;
  return (
    <section className="desk">
      <h2>{bn ? "বিদ্যুৎ সহায়িকা" : "Ask in English, Bangla or Banglish"}</h2>
      <p>
        English · বাংলা · Banglish ·{" "}
        {bn
          ? "শুধু এই ডিভাইসে। ব্যক্তিগত তথ্য দেবেন না।"
          : "Local search and calculations. Keep account numbers, tokens and other private details out."}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          S(q);
        }}
      >
        {input(bn ? "আপনার প্রশ্ন" : "Your question", q, (s) => {
          Q(s.slice(0, 260));
          S("");
        })}
        <button>{bn ? "উত্তর দেখুন" : "Get answer"}</button>
      </form>
      <div className="links">
        {[
          "100 unit er bill koto?",
          "রিচার্জে টাকা কম কেন?",
          "DESCO hotline",
        ].map((s) => (
          <button
            key={s}
            onClick={() => {
              Q(s);
              S(s);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {result && (
          <div className="answer" lang={result.bn ? "bn" : "en"}>
            <strong>{result.answer}</strong>
            <Cite ids={result.refs.map((r) => r.id)} />
            <small>
              22 Dec 2026 · {result.bn ? "স্বাধীন সহায়িকা" : "Independent guide"}
            </small>{" "}
            · <a href={result.page}>{result.bn ? "পরবর্তী ধাপ" : "Next step"}</a>
          </div>
        )}
      </div>
      <details>
        <summary>{bn ? "প্রশ্ন খুঁজুন" : "Search related questions"}</summary>
        {search(q)
          .slice(0, 8)
          .map((x) => (
            <details key={x.id}>
              <summary>{bnMode ? x.question_bn : x.intent}</summary>
              <p>{bnMode ? x.answer_bn : x.answer_en}</p>
              <Cite ids={x.source_ids} />
            </details>
          ))}
      </details>
    </section>
  );
}
export function Finder({ full = false }) {
  const [q, Q] = useState(""),
    [div, D] = useState("All"),
    [district, T] = useState("Select district"),
    [area, A] = useState(""),
    [local, L] = useState("");
  const list = districts.filter(
    (x) => x.id !== "homna" && (div === "All" || x.division === div),
  );
  const { provider, historical, matches } = findDistributor(
    [q, area, local].join(" "),
  );
  const region = list.find(
    (x) =>
      x.district + " " + x.bn === district ||
      [x.district, x.bn, ...x.aliases].some(
        (n) => normalize(n) === normalize(q),
      ),
  );
  const sites = matches.length
    ? matches
    : pbs.filter((x) =>
        normalize(x.name).includes(normalize(region?.district || q)),
      );
  return (
    <section className="desk">
      <h2>Check the name printed on your statement</h2>
      {input(
        "Name or logo on the bill · e.g. DESCO, Polli Biddut or Comilla PBS-3",
        q,
        Q,
      )}
      <div className="pair">
        {pick(
          "Division",
          div,
          (s) => {
            D(s);
            T("Select district");
            A("");
            L("");
          },
          ["All", ...new Set(districts.map((x) => x.division))],
        )}
        {pick(
          "District",
          district,
          (s) => {
            T(s);
            A("");
            L("");
          },
          ["Select district", ...list.map((x) => x.district + " " + x.bn)],
        )}
        {input("Upazila or city", area, A)}
        {input("Locality only · no street address", local, L)}
      </div>
      <div aria-live="polite" className="answer">
        {provider ? (
          <p>
            Heading match · {provider.organization} ·{" "}
            <a href={"tel:" + provider.public_phone}>{provider.public_phone}</a>
          </p>
        ) : (
          <p>
            Districts can overlap service areas and exact boundaries are
            unverified here. Confirm the printed name before calling.
          </p>
        )}
        {(historical || region?.district === "Cumilla") && (
          <p>
            Homna / হোমনা, Cumilla · Possible match only, Cumilla PBS-3. The
            historical list does not establish today’s boundary.{" "}
            <a href={getSources(["homna"])[0].original_url}>
              Regional list p.102
            </a>
          </p>
        )}
        {(area || local) && !historical && (
          <p>No verified locality boundary for this search.</p>
        )}
      </div>
      <details open={full || !!q || !!region}>
        <summary>BREB listings by name ({sites.length})</summary>
        <p>
          Check the exact society number in the official index. A name match
          alone cannot confirm coverage.
        </p>
        <div className="links">
          {sites.map((x) => (
            <a
              key={x.id}
              href={x.verified_url ?? getSources(["pbs"])[0].original_url}
            >
              {x.name}
              {!x.verified_url && " (BREB index)"}
            </a>
          ))}
        </div>
      </details>
      <Cite ids={["pbs", "offices"]} />
      <a href="/services/hotlines">Choose a service number →</a>
    </section>
  );
}
export function Parity() {
  const [u, U] = useState("100"),
    [life, F] = useState(true),
    [filter, H] = useState("All"),
    [load, L] = useState("2"),
    [rent, R] = useState("0");
  return (
    <section className="desk">
      <h2>Do rural and city households pay different electricity rates?</h2>
      <p>
        Six distribution organizations, one residential schedule for the June
        2026 LT-A example. Both columns use identical postpaid terms. Private
        submeters, mini-grids and other contracts need separate checks.
      </p>
      <div className="pair">
        {input("Custom kWh", u, U, true)}
        {pick("Examples", filter, H, ["All", "0–75", "76–400", "401+ "])}
        {input("Sanctioned kW", load, L, true)}
        {input("Rent ৳ (example, default 0)", rent, R, true)}
      </div>
      <label>
        <input type="checkbox" checked={life} onChange={() => F(!life)} />{" "}
        Eligible for lifeline through 50
      </label>
      {attempt(() => {
        const n = num(u),
          opts = { life, load: num(load, 80), rent: num(rent) },
          b = bill(n, opts);
        return (
          <>
            <div className="pair answer" aria-live="polite">
              {["Rural PBS", "City DPDC"].map((x) => (
                <div key={x}>
                  {x} · Energy <strong>{cash(b.energy)}</strong>
                  <br />
                  With demand and rent {cash(b.total)}
                </div>
              ))}
            </div>
            <h3>How to calculate your electricity bill</h3>
            <p>
              Subtract the previous reading, multiply by the meter factor, then
              split the month across bands.
            </p>
            <p>
              <mark>
                {math(n, life)} = {cash(b.energy)}
              </mark>{" "}
              + {cash(b.demand)} demand + {cash(b.rent)} rent. VAT, other fees
              and credits excluded.
            </p>
            <a
              download="lt-a-example.csv"
              href={
                "data:text/csv;charset=utf-8," +
                encodeURIComponent(
                  "June 2026 LT-A,kWh,energy paisa,demand paisa,rent paisa,subtotal paisa,lifeline eligible\nPostpaid," +
                    [n, b.energy, b.demand, b.rent, b.total, life].join(","),
                )
              }
            >
              Download example CSV
            </a>
            <details>
              <summary>Compare monthly examples · energy only</summary>
              <table>
                <thead>
                  <tr>
                    <th>kWh / math</th>
                    <th>PBS</th>
                    <th>DPDC</th>
                  </tr>
                </thead>
                <tbody>
                  {examples
                    .filter(
                      ({ units: x }) =>
                        filter === "All" ||
                        (filter === "0–75" && x <= 75) ||
                        (filter === "76–400" && x > 75 && x <= 400) ||
                        (filter.startsWith("401") && x > 400),
                    )
                    .map(({ units: x }) => (
                      <tr key={x}>
                        <td>
                          <details>
                            <summary>{x}</summary>
                            {math(x, life)}
                            <br />
                            With load and rent {cash(bill(x, opts).total)}
                          </details>
                        </td>
                        <td>{cash(bill(x, opts).energy)}</td>
                        <td>{cash(bill(x, opts).energy)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </details>
          </>
        );
      })}
      <Cite ids={["order", "amend"]} />
    </section>
  );
}
export function Explorer() {
  const [q, Q] = useState(""),
    [code, C] = useState("LT-B"),
    [u, U] = useState("200"),
    [load, L] = useState("3"),
    [month, M] = useState("2026-06");
  const matches = version.classes.filter((x) =>
    normalize([x.id, x.name, x.bn, x.voltage].join(" ")).includes(normalize(q)),
  );
  return (
    <section className="desk">
      <h2>Retail tariff explorer · June 2026</h2>
      {input("Search class, voltage or use · LT-E, সেচ, 11 kV", q, Q)}
      <p>
        Prices in taka per kWh. Read flat alone or use timed registers. Peak
        17:00–23:00, off-peak 23:00–17:00. For EV charging remove 05:00–09:00
        from off-peak and use super off-peak.
      </p>
      <div
        className="scroll"
        tabIndex={0}
        role="region"
        aria-label="Retail price table"
      >
        <table>
          <thead>
            <tr>
              {[
                "Code / use",
                "Supply",
                "Flat",
                "Off",
                "Super off",
                "Peak",
                "৳/kW/mo",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches.map((x) => {
              const p = x.prices;
              return (
                <tr key={x.id}>
                  <th>
                    {x.id} · {x.name}
                    <br />
                    {x.bn}
                  </th>
                  <td>
                    {x.voltage}
                    <br />
                    {x.contract}
                  </td>
                  {[
                    p[0],
                    p[1],
                    p.length === 4 ? p[2] : null,
                    p.length > 1 ? p.at(-1) : null,
                  ].map((r, i) => (
                    <td key={i}>{r ? cash(r) : !i ? "Slabs" : "-"}</td>
                  ))}
                  <td>{x.demand}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!matches.length && <p>No matching code.</p>}
      <p>
        LT and MT use sanctioned load. HT and EHT use the higher of recorded
        maximum and 80% of sanctioned load. MT-5 campuses with mainly
        residential use require the special review on page 4, note 7. Check PBS
        terms separately.
      </p>
      <h3>Irrigation, shop and demand calculator</h3>
      <p>
        Flat register example only. This subtotal excludes VAT, rent, power
        factor, minimum charges and other adjustments.
      </p>
      <div className="pair">
        {pick("Confirmed flat class", code, C, ["LT-B", "LT-E"])}
        {input("Billing month YYYY-MM", month, M)}
        {input("Metered kWh", u, U, true)}
        {input("Contract kW", load, L, true)}
      </div>
      <div className="answer" aria-live="polite">
        {attempt(() => {
          const r = getTariff(month, code),
            b = estimateBill({
              code,
              month,
              provider: providers[0],
              mode: "post",
              voltage: r.voltage,
              units: num(u),
              fees: { load: num(load, 80) },
            });
          return (
            <>
              {b.u} × {cash(r.prices[0])} = {cash(b.energy)} plus {load} × ৳
              {r.demand} demand = <strong>{cash(b.total)}</strong>
            </>
          );
        })}
      </div>
      <button
        onClick={() => {
          U("200");
          L("3");
          M("2026-06");
          C("LT-B");
          Q("");
        }}
      >
        Reset example
      </button>
      <Cite ids={["order", "amend", "library"]} />
    </section>
  );
}
const issues: Record<string, string> = {
  Outage:
    "Record when supply stopped and whether neighbours are affected. Ask for the dated feeder notice.",
  Billing:
    "Compare bill dates, readings, multiplier and arrears. Ask for an itemized review.",
  Recharge:
    "Keep the receipt privately. Ask the biller to trace posting before paying again.",
  "Meter fault":
    "Report the visible display message and time. Request an inspection. Leave seals intact.",
  "Connection delay":
    "Check application status and ask which stage or document is outstanding.",
  Voltage:
    "Record the times and duration. Request a utility inspection. Do not test live equipment.",
  Danger: "Stay away and call 999 from a safe place now.",
};
export function Hotlines() {
  const [id, I] = useState("Power Division"),
    [issue, J] = useState("Outage"),
    [copy, B] = useState("");
  const c = getComplaintRoute(contacts.find((x) => x.organization === id)!.id);
  return (
    <section className="desk">
      <div className="warning">
        <strong>Immediate danger · জরুরি বিপদ</strong>
        <p>
          Fallen wire, sparks, shock, burning smell or flooded equipment? Keep
          away from wires, water and anyone still in contact. Call{" "}
          <a href="tel:999">999</a> from safety. Fire service{" "}
          <a href="tel:102">102</a>.
        </p>
        <p lang="bn">
          তার, পানি ও বিদ্যুৎস্পৃষ্ট ব্যক্তি থেকে দূরে থাকুন। নিরাপদ স্থান থেকে ৯৯৯ এ কল
          করুন।
        </p>
        <Cite ids={["police", "hazard"]} />
      </div>
      <div className="pair">
        {pick(
          "Distributor or central help",
          id,
          I,
          contacts.map((x) => x.organization),
        )}
        {pick("Problem", issue, J, Object.keys(issues))}
      </div>
      <div className="answer" aria-live="polite">
        {issues[issue]}{" "}
        {issue !== "Danger" && (
          <a href={"tel:" + c.public_phone}>
            {c.organization} · {c.public_phone}
          </a>
        )}
      </div>
      {issue !== "Danger" &&
        groups
          .filter((x) => x.id === c.id)
          .map((g) => (
            <div key={g.id} className="links">
              {Object.entries(g.links).map(
                ([kind, link]) =>
                  link && (
                    <a key={kind} href={link.url}>
                      {g.name} · {kind} ↗
                    </a>
                  ),
              )}
            </div>
          ))}
      <a href="/services/finder">
        Unsure who supplies you? Find the local office →
      </a>
      {issue !== "Danger" &&
        contacts.map((x) => (
          <div className="phoneRow" key={x.id}>
            <strong>{x.organization}</strong>
            <a href={"tel:" + x.public_phone}>{x.public_phone}</a>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(x.public_phone);
                  B("Copied " + x.public_phone);
                } catch {
                  B("Select and copy " + x.public_phone);
                }
              }}
              aria-label={"Copy " + x.public_phone}
            >
              Copy
            </button>
          </div>
        ))}
      <p role="status">{copy}</p>
      <p>
        Numbers checked 22 December 2026. Hours, cost and network support
        unconfirmed. Keep the complaint reference, date and promised follow-up.
        Contact the same desk for status, then check eligibility on the
        government grievance portal.
      </p>
      <Cite ids={["power", "offices", "grs"]} />
    </section>
  );
}
export function Paperwork() {
  const [id, I] = useState("BPDB"),
    [code, C] = useState("LT-A");
  const group = groups.find((g) => g.name === id)!;
  const row = getConnectionChecklist(group.id, code)!;
  return (
    <section className="desk">
      <div className="pair">
        {pick(
          "Distributor",
          id,
          I,
          groups.map((g) => g.name),
        )}
        {pick("Class on application", code, C, [
          "LT-A",
          "LT-B",
          "LT-E",
          "LT-C1",
          "LT-T",
        ])}
      </div>
      <p>
        {id} · {version.classes.find((x) => x.id === code)?.name} · Preparation
        list, Power Division pp. 3–4
      </p>
      <div key={id + code}>
        {row.checklist.map((x) => (
          <label key={x}>
            <input type="checkbox" /> {x}
          </label>
        ))}
      </div>
      <p>
        Confirm owner consent, lease format and any conditional papers with your
        office. Check the published fee notice before payment. Save your
        application reference for tracking on the same portal. No deadline or
        deposit amount verified here.
      </p>
      <button onClick={() => window.print()}>Print checklist</button>
      <Cite ids={[group.application, "applications", "docs", "nemcircular"]} />
    </section>
  );
}
export function Dispute() {
  const [a, A] = useState("200"),
    [b, B] = useState("250"),
    [d, D] = useState("30"),
    [e, E] = useState("35");
  return (
    <section className="desk">
      <div className="pair">
        {input("Prior kWh", a, A, true)}
        {input("Current kWh", b, B, true)}
        {input("Prior days", d, D, true)}
        {input("Current days", e, E, true)}
      </div>
      <div className="answer" aria-live="polite">
        {attempt(() => {
          const x = compareBills(num(a), num(b), num(d), num(e));
          return (
            <>
              {x.a.toFixed(2)} → {x.b.toFixed(2)} kWh/day. Energy difference{" "}
              {cash(x.difference)} at the same June LT-A terms. At the prior
              daily pace you would use {(x.a * num(e)).toFixed(1)} kWh in the
              second period.
            </>
          );
        })}
      </div>
      <p>
        For the example, five extra days explain 33.33 of the 50 additional
        units. The remaining 16.67 units reflect a higher daily average. The 50
        units above 200 fall in the ৳9.10 band, adding ৳455 before fees.
      </p>
      {[
        "Same tariff, eligibility and meter multiplier?",
        "Actual reading or estimate? Replacement or rollover record?",
        "Cooling, pumping or other new loads?",
        "Old dues, late fees, rent, credits or payments posted after cutoff?",
      ].map((x) => (
        <label key={x}>
          <input type="checkbox" /> {x}
        </label>
      ))}
      <h2>Complaint draft · for your own use</h2>
      <p>
        To [office], please review [month]. My readings were [start] and [end]
        over [days] days. The statement shows [units]. Please explain the
        multiplier, band allocation and adjustments, and provide a tracking
        reference.
      </p>
      <p lang="bn">
        বরাবর [অফিস], [মাস] মাসের বিল যাচাইয়ের অনুরোধ করছি। [দিন] দিনে রিডিং [শুরু]
        থেকে [শেষ]। বিলে [ইউনিট] দেখাচ্ছে। গুণক, ধাপ ও সমন্বয়ের ব্যাখ্যা এবং অভিযোগ
        নম্বর দিন।
      </p>
      <button onClick={() => window.print()}>Print for my records</button>{" "}
      <a href="/services/hotlines">Contact the distributor</a>
    </section>
  );
}
export function Savings() {
  const [w, W] = useState("1000"),
    [h, H] = useState("2"),
    [after, Y] = useState("1"),
    [base, B] = useState("200");
  return (
    <section className="desk">
      <h2>Energy-saving tips that actually work in Bangladesh</h2>
      <p>
        Start with measured input. Try summer cooling, monsoon laundry or winter
        water heating. Use equivalent full-power hours over 30 days.
      </p>
      <div className="pair">
        {input("Other household kWh", base, B, true)}
        {input("Appliance watts", w, W, true)}
        {input("Hours per day before", h, H, true)}
        {input("Hours per day after", after, Y, true)}
      </div>
      <div className="answer" aria-live="polite">
        {attempt(() => {
          const n = num(base),
            f = (s: string) => units(num(w), 1, num(s, 24), 30, 100),
            a = f(h),
            b = f(after),
            cost = (x: number) => bill(n + x).energy - bill(n).energy;
          return (
            <>
              {a} → {b} kWh. Added LT-A energy {cash(cost(a))} → {cash(cost(b))}
              . <strong>Difference {cash(cost(a) - cost(b))}</strong>. The
              original device alone costs {cash(bill(a).energy)} under eligible
              household assumptions. A custom flat ৳8.50 instead gives{" "}
              {cash(bill(a, { flat: 8.5 }).energy)}.
            </>
          );
        })}
      </div>
      <button
        onClick={() => {
          B("200");
          W("1000");
          H("2");
          Y("1");
        }}
      >
        Reset scenario
      </button>{" "}
      <a href="/appliance-calculator">Compare several devices →</a>
    </section>
  );
}
