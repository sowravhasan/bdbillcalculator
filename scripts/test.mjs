import assert from "node:assert/strict";
import test from "node:test";
import { num, units, bill, recharge, budgetUnits } from "../src/lib/engine.ts";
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
} from "../src/lib/guide.ts";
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
import { search } from "../src/lib/guide.ts";
test("explicit fixtures: Bangla digits, 200/100 units, DESCO alias", () => {
  // Bangla-digit input parses to the same number as Latin digits.
  assert.equal(num("২০০"), 200);
  assert.equal(num("২০০"), num("200"));
  // 200 kWh, 2 kW sanctioned load, 5% example VAT, rent default 0:
  // energy ৳1,457.00 + demand ৳84.00 = ৳1,541.00; VAT ৳77.05.
  const b200 = bill(200, { load: 2, vat: 5 });
  assert.equal(b200.energy, 145700);
  assert.equal(b200.rent, 0);
  assert.equal(b200.total, 161805);
  assert.equal(b200.total / 100, 1618.05);
  // 100 kWh energy only: 75 x ৳5.26 + 25 x ৳8.50 = ৳607.00.
  assert.equal(bill(100).energy, 60700);
  assert.equal(bill(100).energy / 100, 607);
  // Opt-in rent presets are examples only; default stays 0 above.
  assert.equal(bill(100, { load: 2, vat: 5, rent: 40 }).total, 76755);
  assert.equal(bill(100, { load: 2, vat: 5, rent: 250 }).total, 98805);
  // DESCO alias resolves in English and Bangla, bare name routes to helpline.
  assert.equal(findDistributor("DESCO").provider.id, "desco");
  assert.equal(findDistributor("ডেসকো").provider.id, "desco");
  assert.equal(findDistributor("DESCO").provider.public_phone, "16120");
  const bare = ask("DESCO");
  assert.equal(bare.id, "outage");
  assert.equal(bare.page, "/services/hotlines");
  assert.match(bare.answer, /16120/);
  assert.match(ask("ডেসকো").answer, /16120/);
  assert.equal(ask("ডেসকো").bn, true);
  // Bangla knowledge aliases reach the tenant / prepaid records.
  assert.equal(search("ভাড়াটিয়া")[0].id, "tenant");
  assert.equal(search("সাবমিটার")[0].id, "tenant");
  assert.equal(search("প্রিপেইড")[0].id, "less");
});

test("calculator boundaries 0/50/51/75/76/200/201, empty and negative", () => {
  // Full residential fixture: 2 kW sanctioned, 5% VAT example, rent ৳0.
  const opts = { load: 2, vat: 5, rent: 0 };
  const expected = {
    0: [0, 8820],
    50: [23150, 33128], // lifeline energy; demand ৳84 charged at 50 too
    51: [26826, 36987], // regular price from unit one; demand unchanged
    75: [39450, 50243],
    76: [40300, 51135],
    200: [145700, 161805],
    201: [146610, 162761],
  };
  for (const [u, [energy, total]] of Object.entries(expected)) {
    const b = bill(Number(u), opts);
    assert.equal(b.energy, energy, `energy at ${u}`);
    assert.equal(b.demand, 8400, `demand at ${u}`);
    assert.equal(b.total, total, `total at ${u}`);
  }
  assert.equal(bill(100, opts).total, 72555); // ৳725.55 fixture
  // Empty / negative / malformed input is rejected, never silently zeroed.
  for (const x of ["", " ", "-1", "-৫০", "abc", "1,000"])
    assert.throws(() => num(x), `num(${JSON.stringify(x)})`);
  assert.equal(num("২০০"), 200);
  for (const x of [-1, -0.5, NaN, Infinity]) assert.throws(() => bill(x));
  // Other calculator engines at their boundaries.
  assert.equal(units(0, 1, 2, 30, 100), 0);
  assert.throws(() => units(-1, 1, 2, 30, 100));
  assert.throws(() => units(100, 0, 2, 30, 100));
  assert.deepEqual(recharge(0, 5, 0, 0, 0, true), {
    tax: 0,
    rebate: 0,
    balance: 0,
    kwh: 0,
  });
  assert.throws(() => recharge(-5, 5, 0, 0, 0, true));
  assert.equal(budgetUnits(0, opts), null); // fees alone exceed ৳0
  assert.equal(budgetUnits(331.28, opts).units, 50);
  assert.equal(budgetUnits(369.87, opts).units, 51);
});
test("v11 regression fixtures and postpaid rebate", () => {
  const expected = [[50,23150],[51,26826],[60,31560],[75,39450],[76,40300],[100,60700],[200,145700],[300,236700],[600,633100],[700,806600]];
  for (const [u,e] of expected) assert.equal(bill(u).energy, e, String(u));
  assert.equal(bill(100).rebate, 0);
  assert.ok(bill(100,{pre:true}).rebate > 0);
  assert.equal(units(1000,1,2,30,100), 60);
});
