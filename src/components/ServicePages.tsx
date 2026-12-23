import { tasks } from "../lib/services";
import { serviceGuides, type Guide } from "../lib/content";
export function GuideBlock({ guide }: { guide: Guide }) {
  return (
    <section>
      <h2>How to use this page</h2>
      <p>{guide.intent}</p>
      <h3>Formula and method</h3>
      <p>{guide.formula}</p>
      <h3>Worked example</h3>
      <p>{guide.example}</p>
      <h3>What to enter or prepare</h3>
      <ul>{guide.inputs.map((x) => <li key={x}>{x}</li>)}</ul>
      <h3>Assumptions and limitations</h3>
      <p>{guide.limits}</p>
      <h3>Questions</h3>
      {guide.faqs.map(([q, a]) => (
        <details key={q}><summary>{q}</summary><p>{a}</p></details>
      ))}
      <div className="links">
        {guide.links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </div>
    </section>
  );
}
import {
  Assistant,
  Cite,
  Dispute,
  Explorer,
  Finder,
  Hotlines,
  Paperwork,
  Parity,
  Savings,
} from "./Lazy";
import history from "../../data/update_history.json";
import kb from "../../data/knowledge.json";
import {
  ReceiptText,
  WalletCards,
  ChartNoAxesCombined,
  Files,
  Leaf,
  BookOpen,
} from "lucide-react";
export function Tasks({ bn = false }) {
  return (
    <section className="serviceTasks">
      <h2>{bn ? "কোন সেবা চান?" : "What do you need help with?"}</h2>
      <div className="taskGrid">
        {tasks.map(([key, title, , local], i) => {
          const Icon = [
            ReceiptText,
            WalletCards,
            ChartNoAxesCombined,
            Files,
            Leaf,
            BookOpen,
          ][i];
          return (
            <a key={key} href={"/services/" + key}>
              <Icon aria-hidden />
              {bn ? local : title}
            </a>
          );
        })}
      </div>
      <div className="links">
        <a href="/services/assistant">
          {bn ? "প্রশ্ন করুন" : "Ask in English or বাংলা"} →
        </a>
        <a href="/services/hotlines">
          {bn ? "জরুরি নম্বর" : "Power cut or billing problem?"} →
        </a>
      </div>
    </section>
  );
}
export function ServicePage({ path }: { path: string }) {
  const k = path.split("/")[1];
  return (
    <>
      {!k && <Tasks />}
      {(!k || k === "assistant") && <Assistant />}
      {k === "finder" && (
        <>
          <Finder full />
          <p>
            In Dhaka, check for DPDC, DESCO or a numbered PBS. In a town,
            compare the printed utility name with the office on your last
            receipt. For a farm, confirm the pump connection separately from the
            home. A remote settlement may have a private mini-grid or standalone
            solar. Check the supply contract first.
          </p>
          <Cite ids={["power", "pbs", "idcol"]} />
        </>
      )}
      {k === "hotlines" && <Hotlines />}
      {k === "rates" && (
        <>
          <Explorer />
          <Parity />
          <h2>Order history</h2>
          {history.map((x) => (
            <p key={x.id}>
              {x.id} · {x.change}
            </p>
          ))}
          <p>
            Retail tariffs apply to the end customer. Bulk purchases and
            transmission charges belong to other stages of supply. The June
            schedule remains subject to later orders. Check the register before
            applying it to another month.
          </p>
        </>
      )}
      {k === "connections" && (
        <>
          <Paperwork />
          <h2>Changing an existing connection</h2>
          <p>
            For inheritance, tenancy or a change of name, ask which authority or
            succession papers your office accepts. For an increase, reduction,
            three-phase conversion or shift, describe the present and proposed
            load. Ask for a written estimate including any deposit change.
          </p>
          <p>
            For reconnection or closure request a dated final reading and dues
            breakdown. For inspection or replacement keep the old closing and
            new opening readings. Use official channels for documents. We
            collect none.
          </p>
          <a href="/services/hotlines">Track a delay →</a>
        </>
      )}
      {k === "dispute" && (
        <>
          <Dispute />
          <p>A higher total alone cannot establish theft or a faulty meter.</p>
          <Cite ids={["order", "amend", "power"]} />
        </>
      )}
      {k === "bill" && (
        <>
          <section className="desk">
            <h2>Illustrative example · June LT-A</h2>
            <p>Fictional postpaid household · 30 days · actual readings</p>
            <dl>
              {[
                [
                  "1 · Reading / রিডিং",
                  "1,100 − 1,000 = 100. Multiplier 1 gives 100 kWh. Check both register dates.",
                ],
                [
                  "2 · Energy / বিদ্যুৎ মূল্য",
                  "75 × ৳5.26 + 25 × ৳8.50 = ৳607.00.",
                ],
                [
                  "3 · Demand / ডিমান্ড",
                  "Sanctioned 2 kW × ৳42 = ৳84. Connected load is the sum of attached device ratings.",
                ],
                [
                  "4 · Rent and VAT / ভাড়া ও ভ্যাট",
                  "Illustrative ৳40 rent. Example 5% of ৳731 gives ৳36.55. Monthly subtotal ৳767.55.",
                ],
                [
                  "5 · Payable / পরিশোধযোগ্য",
                  "Add ৳100 prior dues and subtract ৳60 already paid. Example total ৳807.55. Check the due date and any subsequent credits before paying.",
                ],
              ].map(([a, b]) => (
                <div className="answer" key={a}>
                  <dt>
                    <strong>{a}</strong>
                  </dt>
                  <dd>{b}</dd>
                </div>
              ))}
            </dl>
            <p>
              Check whether a minimum replaces a smaller charge. Record late
              fees separately. If the reading is estimated, request the
              actual-reading adjustment. For rollover, obtain the documented
              register limit. For solar, separate imports and exports before
              applying the settlement rules.
            </p>
            <Cite ids={["order", "amend", "prepaid"]} />
          </section>
          <section className="desk">
            <h2>Shared meter and tenants · সাবমিটার ও ভাড়াটিয়া</h2>
            <p>
              Worked example: the main meter records 320 units. Room A reports
              120, Room B reports 160 and measured common use (pump, stairs)
              is 25, leaving 15 units unexplained. Do not price a tenant
              share until that gap is explained, a room read three days
              early at five units a day would explain it exactly. If the
              rooms then agree to split only the measured common use equally,
              the allocated totals are 132.5 and 172.5 units. Pricing each
              room as a separate lifeline home understates a single combined
              LT-A account, because the higher bands apply to the combined
              consumption.
            </p>
            <p>
              VAT and meter rent in these examples are editable illustrations:
              rent defaults to ৳0 and the ৳40 / ৳250 presets are opt-in
              examples only, not verified charges. Source and date: June 2026
              LT-A comparison, documents checked 22 December 2026; no newer
              retail order was found in that check, so later changes are
              unverified here. This does not decide what a landlord may
              legally charge, and submeter accuracy is unverified here. Next
              action: ask for same-date readings for the main meter, every
              room and common loads, plus the written method for demand, rent,
              VAT, old arrears and rounding.
            </p>
            <a href="/blog/shared-meter-reconciliation">
              Reconcile a shared meter step by step →
            </a>
          </section>
          <a href="/meter-reading-calculator">Calculate from readings →</a>
        </>
      )}
      {k === "prepaid" && (
        <>
          <h2>Follow the receipt before buying again</h2>
          <p>
            In the BSS example a ৳1,000 deposit includes ৳47.62 VAT. Subtract
            ৳84 demand and ৳40 rent, then add ৳4.14 rebate. The result is
            ৳832.52 credit. The number of units depends on consumption already
            recorded this month.
          </p>
          <p>
            Check whether your device expects a private keypad token, card
            transfer or remote posting. Confirm the model and receipt status
            with support. For a smart meter check whether the displayed register
            is taka or kWh. Meter balance codes are unverified here, no
            verified manual for your exact model is loaded, so ask your
            distributor before entering any code. Never share a token, open a
            cover or try undocumented codes.
          </p>
          <Cite ids={["prepaid", "order", "power"]} />
          <a href="/prepaid-calculator">Reconcile a deposit →</a>
        </>
      )}
      {k === "saving" && (
        <>
          <Savings />
          <h2>From generation to the meter</h2>
          <p>
            Thermal plants, renewable generators and imports supply the grid.
            Public and independent producers generate power. Transmission
            carries it to distribution networks. A local distributor or rural
            society serves the customer. BERC issues the June retail order.
          </p>
          <p>
            Planned maintenance isolates equipment for work. Load shedding
            manages a supply gap. A local fault can affect just one street.
            Check the dated utility notice before making plans.
          </p>
          <p>
            For rooftop solar, log daytime self-use separately from exported
            energy. For standalone systems or captive generators, compare
            battery losses or fuel costs using your own records. A battery
            shifts energy between hours and requires extra charging input.
          </p>
          <Cite
            ids={["grid", "nwpgcl", "nemfaq", "nemguide", "idcol", "order"]}
          />
          <a href="/solar-calculator">Model solar self-use →</a>
        </>
      )}
      {["bill", "prepaid", "saving", "connections"].includes(k) && (
        <section>
          <h2>Questions · প্রশ্নোত্তর</h2>
          {kb
            .filter(
              (x) =>
                x.related_pages[0] === "/" + path && x.family !== "classes",
            )
            .map((x) => (
              <details key={x.id}>
                <summary>
                  {x.intent} · {x.question_bn}
                </summary>
                <p>{x.answer_en}</p>
                <p lang="bn">{x.answer_bn}</p>
                <Cite ids={x.source_ids} />
              </details>
            ))}
        </section>
      )}
      {k && serviceGuides[k] && <GuideBlock guide={serviceGuides[k]} />}
      {k && <a href="/services">All services →</a>}
    </>
  );
}
