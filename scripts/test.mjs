import assert from "node:assert/strict";
import test from "node:test";
import { num, units, bill, recharge, budgetUnits } from "../engine.ts";
for (const u of [
  0, 1, 10, 49, 50, 51, 74, 75, 76, 99, 100, 150, 199, 200, 201, 250, 299, 300,
  301, 350, 399, 400, 401, 450, 500, 599, 600, 601, 700, 1000, 5000, 60, 0.5,
  75.75,
])
  test("LT-A " + u, () => {
    let sum = 0;
    for (let i = 0; i < u; i++)
      sum += Math.round(
        Math.min(1, u - i) *
          (u <= 50
            ? 463
            : i < 75
              ? 526
              : i < 200
                ? 850
                : i < 300
                  ? 910
                  : i < 400
                    ? 962
                    : i < 600
                      ? 1501
                      : 1735),
      );
    assert.equal(bill(u).energy, sum);
  });
test("edited methods and charges", () => {
  assert.equal(units(1000, 1, 2, 30, 100), 60);
  assert.equal(units(75, 2, 1.5, 30, 50), 3.375);
  assert.equal(bill(60, { flat: 8.5 }).total, 51000);
  assert.equal(bill(50, { load: 2 }).demand, 8400);
  assert.equal(bill(50, { life: false, load: 3 }).total, 38900);
  assert.equal(bill(100, { load: 2, vat: 5 }).total, 72555);
  assert.equal(
    bill(100, { load: 2, vat: 5, pre: true, rent: 40, extra: 10 }).total,
    77389,
  );
  assert.equal(recharge(1000, 5, 124, 0, 0, true).balance, 83252);
  assert.equal(recharge(1000, 5, 0, 0, 0, true).balance, 95714);
  assert.equal(num("১২৩.৪"), 123.4);
  for (const x of ["", "1e5", "-1", "1000001", "abc", "NaN"])
    assert.throws(() => num(x));
  for (const x of [-1, 1e9, NaN]) assert.throws(() => bill(x));
});
test("whole-unit budgets respect the lifeline jump and fees", () => {
  const opts = { load: 2, vat: 5 };
  for (const k of [
    0, 1, 49, 50, 51, 75, 76, 100, 200, 300, 400, 500, 600, 700, 1200,
  ]) {
    const amount = bill(k, opts).total;
    assert.equal(budgetUnits(amount / 100, opts).units, k);
    if (k) assert.equal(budgetUnits((amount - 1) / 100, opts).units, k - 1);
  }
  assert.equal(budgetUnits(350, opts).units, 50);
  assert.equal(budgetUnits(510, { flat: 8.5 }).units, 60);
  assert.equal(budgetUnits(40, { rent: 41 }), null);
  assert.equal(budgetUnits(3000, { ...opts, rent: 40 }).units, 338);
  assert.throws(() => budgetUnits(NaN));
});
import {
  estimateBill,
  getTariff,
  compareBills,
  getMeterGuide,
  getConnectionChecklist,
  findDistributor,
  ask,
} from "../guide.ts";
test("service boundaries", () => {
  const base = {
    provider: "BPDB",
    month: "2026-06",
    code: "LT-A",
    mode: "post",
    voltage: "230/400 V",
    start: 15,
    end: 16.5,
    factor: 2,
  };
  assert.equal(estimateBill(base).u, 3);
  for (const change of [
    { end: 12 },
    { factor: 0 },
    { code: "HT-2" },
    { month: "2026-12" },
    { voltage: "11 kV" },
  ])
    assert.throws(() => estimateBill({ ...base, ...change }));
  assert.throws(() => getTariff("2026-13", "LT-A"));
  assert.throws(() => units(1000, 1, 24, 30, 101));
  assert.throws(() => compareBills(12, 15, 0, 31));
  assert.equal(compareBills(200, 260, 30, 30).difference, 54600);
  assert.equal(bill(0, { load: 2 }).total, 8400);
  assert.equal(getMeterGuide("desco").manual, null);
  assert.equal(getConnectionChecklist("nesco", "LT-E").provider, "nesco");
  assert.equal(findDistributor("Dhaka").provider, undefined);
  assert.equal(ask("My OTP is 123456").id, "unknown");
  assert.equal(ask("fallen wire 123456789").id, "danger");
  assert.equal(ask("-12 units").id, "unknown");
});
test("recharge stays within the model at discontinuities", () => {
  for (const used of [0, 49, 50, 51, 74, 75, 76]) {
    const r = recharge(100, 0, 0, 0, used, true, 20, 10);
    assert.equal(r.balance, 11045);
    assert.ok(bill(used + r.kwh).energy - bill(used).energy <= r.balance);
  }
  assert.equal(recharge(10, 0, 0, 0, 50, true).kwh, 0);
  assert.throws(() => recharge(50, 5, 0, 0, 0, true, 0, 55));
});
