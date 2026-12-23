import {
  ArrowUpRight,
  Gauge,
  Landmark,
  ReceiptText,
  Wallet,
  BatteryCharging,
  ArrowLeftRight,
  Plug,
  Sun,
  SearchCheck,
} from "lucide-react";
import { bill, tariff } from "../lib/engine";
const format = (p: number) => "৳" + (p / 100).toFixed(2);
const base = { load: 2, vat: tariff.vat };
export const toolIcons = [
  Gauge,
  Plug,
  BatteryCharging,
  ArrowLeftRight,
  Landmark,
  Sun,
  Wallet,
];
export function BillGuide() {
  return (
    <section id="bill-check" className="billGuide">
      <small>
        <SearchCheck /> BILL CHECK
      </small>
      <h2>Why is my electricity bill higher this month?</h2>
      <p>
        Start with two statements. Find the first line that changed, then check
        whether it explains the increase in taka.
      </p>
      <div className="guideSteps">
        {[
          [
            Gauge,
            "More days on the bill",
            "A 310-unit bill over 31 days and a 280-unit bill over 28 days both average 10 units a day. Compare daily use before looking for a faulty appliance.",
            "/bill-comparison",
            "Compare reading periods",
          ],
          [
            ReceiptText,
            "More expensive units",
            "Going from 190 to 210 units adds 10 units in each of two bands. With the same 2 kW load and no rent, the increase is " +
              format(bill(210, base).total - bill(190, base).total) +
              " including VAT.",
            "/blog/residential-slab-calculation",
            "Trace the tariff bands",
          ],
          [
            Wallet,
            "Same usage, more to pay",
            "At 100 units, increasing the sanctioned load from 1 to 2 kW adds " +
              format(
                bill(100, base).total - bill(100, { ...base, load: 1 }).total,
              ) +
              " including VAT. Also compare rent, old balances and late fees.",
            "/blog/demand-charge-vat",
            "Check demand and VAT",
          ],
        ].map(([Icon, h, p, url, action]) => (
          <div key={String(h)}>
            <Icon aria-hidden />
            <h3>{String(h)}</h3>
            <p>{String(p)}</p>
            <a href={String(url)}>
              {String(action)} <ArrowUpRight />
            </a>
          </div>
        ))}
      </div>
      <details>
        <summary>My prepaid balance fell immediately after recharging</summary>
        <p>
          Compare the gross payment with the net credit on your vend receipt.
          Identify VAT, then look for demand, meter rent and emergency credit
          recovery. For a second recharge in the same month, mark monthly fees
          as paid only if an earlier receipt shows the deduction.
        </p>
        <a href="/prepaid-calculator">Check a recharge</a>
      </details>
      <details>
        <summary>The meter shows fewer units than the last bill</summary>
        <p>
          Check the reading date and register. A prepaid balance in taka is
          different from a cumulative kWh reading. If a meter was replaced,
          calculate the old and new intervals separately. Do not subtract one
          meter’s opening value from the other meter’s final value.
        </p>
        <a href="/blog/meter-reading-multiplier">
          Work through a meter replacement
        </a>
      </details>
      <details>
        <summary>My calculation still differs from the statement</summary>
        <p>
          Match the tariff class, billing days and sanctioned load. Compare the
          energy subtotal before tax. If it matches, inspect the other lines
          separately. For a disputed reading, contact the provider printed on
          your statement. Keep meter numbers and payment codes private.
        </p>
        <a href="#providers">Find provider links</a>
      </details>
    </section>
  );
}
export function BudgetGuide() {
  const example = 120;
  const invoice = bill(example, base);
  return (
    <section className="budgetGuide">
      <h2>How to work backwards from a bill in taka</h2>
      <div className="twocol">
        <div>
          <h3>Start with the amount for this month</h3>
          <p>
            For an invoice, enter the payable amount and include any arrears in
            the adjustments panel. If you already subtracted those arrears,
            leave the field at zero. For a spending limit, enter the maximum you
            want to pay.
          </p>
          <p>
            For a prepaid deposit, use the{" "}
            <a href="/prepaid-calculator">recharge calculator</a>. A deposit can
            settle past deductions, and the energy price depends on how many
            units you have used this month.
          </p>
        </div>
        <div>
          <h3>Worked example for {format(invoice.total)}</h3>
          <p>
            With 2 kW sanctioned load, no rent and 5% VAT, {example} units cost{" "}
            {format(invoice.energy)} in energy. Add {format(invoice.demand)} for
            demand and {format(invoice.tax)} in VAT. The next whole unit would
            bring the total to {format(bill(example + 1, base).total)}.
          </p>
          <p>
            A budget between these two totals covers {example} whole units. The
            remainder is money left in your budget, not a utility credit.
          </p>
        </div>
      </div>
      <h3>Why can several budgets give the same result?</h3>
      <p>
        Eligible lifeline pricing ends at 50 kWh. Under these assumptions, 50
        units cost {format(bill(50, base).total)} while 51 cost{" "}
        {format(bill(51, base).total)}. An amount between them still buys at
        most 50 whole units. The calculator checks complete bills so it accounts
        for the change in energy pricing while holding sanctioned load constant.
      </p>
      <p>
        Use the result as a ceiling for planning. Only actual meter readings
        establish your consumption, especially when the register includes
        fractions of a unit.
      </p>
    </section>
  );
}
