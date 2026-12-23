import versions from "../../data/tariff_versions.json" with { type: "json" };
export const version = versions[0];
export const tariff = {
  version: "LT-A · June 2026",
  checked: "2026-12-22",
  life: version.life,
  steps: version.steps.map(([end, price]) => [end ?? Infinity, price!]),
  demand: version.classes[0].demand,
  vat: 5, // editable illustration
  rebate: version.rebate,
  order:
    "https://customer.nesco.gov.bd/uploads/acts_and_policies/Retail-electricity-tariff-2026.pdf",
  correction:
    "https://customer.nesco.gov.bd/uploads/acts_and_policies/Retail-electricity-tariff-2026-amendment.pdf",
  prepaid: "https://www.bssnews.net/news-flash/435121",
};
export const providers = [
  "BPDB",
  "DESCO",
  "DPDC",
  "BREB / Palli Bidyut",
  "WZPDCL",
  "NESCO",
];
export function num(s: string, max = 1000000, min = 0) {
  const a = s.trim().replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 2534));
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(a) || +a > max || +a < min)
    throw Error("range");
  return +a;
}
const round = (x: number) => Math.round(x + 1e-7);
export function units(w: number, q: number, h: number, d: number, p: number) {
  if (
    ![w, q, h, d, p].every((x) => Number.isFinite(x) && x >= 0 && x <= 1e6) ||
    h > 24 ||
    p > 100 ||
    !Number.isInteger(q) ||
    !q ||
    !d
  )
    throw Error("appliance");
  return (w * q * h * d * p) / 100000;
}
export function bill(
  u: number,
  o: {
    life?: boolean;
    flat?: number;
    load?: number;
    rent?: number;
    vat?: number;
    extra?: number;
    demand?: number;
    pre?: boolean;
  } = {},
) {
  if (!Number.isFinite(u) || u < 0 || u > 1e6) throw Error("units");
  for (const [key, x] of Object.entries(o))
    if (
      typeof x === "number" &&
      (!Number.isFinite(x) || Math.abs(x) > 3e6 || (key !== "extra" && x < 0))
    )
      throw Error(key);
  const life = o.flat === undefined && o.life !== false && u <= 50;
  const bands =
    o.flat !== undefined
      ? [[Infinity, o.flat * 100]]
      : life
        ? [[50, tariff.life]]
        : tariff.steps;
  let energy = 0,
    start = 0;
  const rows = [];
  for (const [end, price] of bands) {
    if (u <= start) break;
    const used = Math.min(u, end) - start,
      cost = round(used * price);
    rows.push({ used, price, cost });
    energy += cost;
    start = end;
  }
  const demand = round((o.load ?? 0) * (o.demand ?? tariff.demand) * 100),
    rent = round((o.rent ?? 0) * 100),
    base = energy + demand + rent,
    tax = round((base * (o.vat ?? 0)) / 100),
    rebate = o.pre ? round((base * tariff.rebate) / 100) : 0,
    extra = round((o.extra ?? 0) * 100);
  return {
    u,
    life,
    rows,
    energy,
    demand,
    rent,
    tax,
    rebate,
    extra,
    total: base + tax - rebate + extra,
  };
}
// Search whole kWh against the same rounded bill used by the invoice.
export function budgetUnits(
  taka: number,
  options: Parameters<typeof bill>[1] = {},
) {
  if (!Number.isFinite(taka) || taka < 0 || taka > 1e6) throw Error("budget");
  const limit = round(taka * 100);
  let low = 0,
    high = 1000000;
  if (bill(0, options).total > limit) return null;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (bill(mid, options).total <= limit) low = mid;
    else high = mid - 1;
  }
  const result = bill(low, options);
  return {
    units: low,
    remaining: limit - result.total,
    next: low === 1000000 ? null : bill(low + 1, options).total,
  };
}
export function recharge(
  amount: number,
  vat: number,
  fixed: number,
  debt: number,
  used: number,
  life: boolean,
  opening = 0,
  channelFee = 0,
) {
  if (
    channelFee > amount ||
    ![amount, vat, fixed, debt, used, opening, channelFee].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 4e6,
    ) ||
    used > 1e6 ||
    vat > 100
  )
    throw Error("deposit");
  const gross = round(amount * 100) - round(channelFee * 100),
    tax = round((gross * vat) / (100 + vat)),
    remaining = gross - tax - round((fixed + debt) * 100),
    rebate = round((Math.max(0, remaining) * tariff.rebate) / 100),
    balance = remaining + rebate + round(opening * 100);
  const prior = bill(used, { life }).energy;
  let l = 0,
    r = 1e6 - used;
  for (let i = 0; i < 50; i++) {
    const m = (l + r) / 2;
    if (bill(used + m, { life }).energy - prior <= balance) l = m;
    else r = m;
  }
  return { tax, rebate, balance, kwh: Math.floor(l * 100) / 100 };
}
export const presets: Record<string, number> = {
  "Ceiling fan": 75,
  "Table fan": 45,
  "LED bulb": 9,
  "Tube light": 36,
  Refrigerator: 130,
  "Deep freezer": 200,
  Television: 85,
  Desktop: 180,
  "Gaming PC": 400,
  Laptop: 45,
  "Wi-Fi router": 10,
  "Mobile charger": 12,
  "Washing machine": 500,
  "Rice cooker": 700,
  Kettle: 1500,
  Microwave: 1200,
  Oven: 1800,
  "Induction cooker": 1600,
  Iron: 1000,
  "Water pump": 750,
  "Water heater": 1000,
  "Air cooler": 150,
  "1 ton AC": 1100,
  "1.5 ton AC": 1550,
  "2 ton AC": 2200,
  "Inverter AC": 900,
  "Non-inverter AC": 1450,
  IPS: 40,
};
