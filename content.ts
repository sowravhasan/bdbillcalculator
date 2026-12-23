// v12 long-form guide content for tool and service pages.
// Every taka figure below is produced by the central engine in engine.ts
// (residential LT-A, June 2026) and is covered by scripts/test.mjs fixtures.
export type Guide = {
  intent: string;
  formula: string;
  example: string;
  inputs: string[];
  limits: string;
  faqs: [string, string][];
  links: [string, string][];
};
export const toolGuides: Record<string, Guide> = {
  "meter-reading-calculator": {
    intent:
      "Use this page when you have two register values and need the consumption between them, before any pricing. It answers one narrow question: how many kWh did the meter record in this interval? Pricing that quantity is a separate step on the home calculator, because the same 130 units cost different amounts depending on what else was used in the billing month.",
    formula:
      "Units = (closing reading - opening reading) x multiplier. Daily average = units / elapsed days between the two reading dates.",
    example:
      "A register moving from 320 to 385 with a printed multiplier of 2 records (385 - 320) x 2 = 130 kWh. Priced alone as a residential month, 130 units cost ৳862.00 in energy (75 x ৳5.26 + 55 x ৳8.50), before demand, rent and VAT. If those 130 units were added to a month that already had 100 units, the extra cost would be higher, because more of them fall in the ৳9.10 band above 200.",
    inputs: [
      "Opening reading: the register value at the start date, copied exactly including any decimal digit your meter shows.",
      "Closing reading: the register value at the end date, from the same register (not a peak or off-peak sub-register).",
      "Multiplier: use 1 unless your bill or meter plate prints a multiplication factor; never guess it.",
      "Dates: enter both reading dates so the daily average uses real elapsed days, not an assumed 30.",
    ],
    limits:
      "This page cannot detect a faulty meter, a rollover past the register maximum, or a replacement meter. For a replacement, calculate the old meter interval and the new meter interval separately and add them. If the closing value is lower and no rollover is documented, stop and ask your distributor rather than entering a negative interval.",
    faqs: [
      ["Why does my bill show more units than the reading difference?", "Check for a printed multiplier first, then check whether the bill covers more days than your two readings, and whether an estimated earlier reading was corrected in this cycle."],
      ["Should I include the decimal digit?", "Copy the register the way your distributor records it. If the bill prints whole units, a decimal difference of 0.4 kWh will not change the billed total, but it matters for your own daily tracking."],
      ["What if the meter was replaced mid-month?", "Use the old meter final reading and the new meter opening reading as separate endpoints, calculate both intervals, and add them before pricing the month."],
      ["Does a lower daily average always mean a lower bill?", "Not always. A longer billing period can raise the monthly total even when daily use falls, and crossing a slab boundary reprices earlier units. Compare full months with the same settings."],
    ],
    links: [["/", "Price these units on the home calculator"], ["/blog/meter-reading-multiplier", "Multiplier worked example"], ["/services/bill", "Read a full sample bill line by line"]],
  },
  "appliance-calculator": {
    intent:
      "Use this page to rank appliances by monthly energy, not by the watt number on the label. A kettle looks expensive at 1,500 W but runs for minutes; a router looks cheap at 10 W but never switches off. The useful output is kWh per month for each device, and then the change in your whole-home bill when that device is added or removed.",
    formula:
      "Monthly kWh = watts x quantity x hours per day x days x duty fraction / 1,000. Duty fraction is the share of the time the device actually draws full power, which matters for fridges, ACs and pumps.",
    example:
      "A 75 W ceiling fan running 8 hours a day for 30 days uses 75 x 8 x 30 / 1,000 = 18 kWh. Added to a home already using 100 units, the energy charge rises from ৳607.00 to ৳760.00, so the fan costs ৳153.00 that month, not 18 times a single flat rate. The same fan in a home using 40 units would cost far less, because those units stay near the lifeline price.",
    inputs: [
      "Watts: measured input power if you have it, otherwise the rating plate value. For ACs use electrical input, not cooling capacity in tons.",
      "Hours per day: honest average hours, including weekends. A guest room fan is not a bedroom fan.",
      "Days: use the real days in the billing period when comparing with a bill.",
      "Duty fraction: 100% for lamps and fans, lower for cycling loads such as fridges and inverter ACs. If you measured weekly kWh directly, do not apply a duty factor again.",
    ],
    limits:
      "Nameplate watts are a scenario, not a measurement. Voltage variation, thermostat cycling, standby draw and shared circuits all move the result. Treat the output as a ranking tool: it reliably shows which device to investigate first, even when the exact taka figure is approximate.",
    faqs: [
      ["Why is the taka cost different from units times the unit price?", "Because residential pricing is progressive. The calculator adds your appliance to a household baseline and prices the whole month, so the marginal units may sit in a higher band than your average unit."],
      ["How do I estimate a fridge?", "Measure a full week if you can. A week of 8.4 kWh projects to 36 units over 30 days. Without a meter, use the annual energy label divided by 12 as a starting point."],
      ["Should standby power be included?", "Yes, as its own line. A 10 W standby load avoided for 12 hours a day saves 3.6 units a month, which can exceed the saving from a smart plug that itself draws power."],
      ["Can I compare two replacement models here?", "Yes. Enter each model with the same hours and baseline, then divide any price premium by the monthly bill difference to get a simple payback period."],
    ],
    links: [["/energy-tips", "Seven day measurement protocol"], ["/blog/ceiling-fan-hours", "Fan hours by room"], ["/bill-comparison", "Compare two full months"]],
  },
  "prepaid-calculator": {
    intent:
      "Use this page to reconcile a prepaid recharge: how much of your deposit became usable energy credit, and how many units that credit can still buy this month. It is not a bill estimator. A deposit is cash in; the receipt deductions decide how much energy that cash represents, and consumption already recorded this month decides the price of the next units.",
    formula:
      "VAT inside a deposit = amount x VAT / (100 + VAT). Credit = deposit - VAT - unsettled monthly fees - recoveries + rebate on the positive remainder. Units are then priced from your month-to-date consumption upward through the slabs.",
    example:
      "In the published BSS example, a ৳1,000 deposit contains ৳47.62 VAT at 5%. Subtracting ৳84 demand for 2 kW and an illustrative ৳40 rent leaves ৳828.38, and the 0.5% rebate adds ৳4.14, giving ৳832.52 of credit. How many units that buys depends on the month so far: early in the month more units sit in the ৳5.26 band, while after 200 units each new unit costs ৳9.10 or more.",
    inputs: [
      "Deposit amount: the gross taka you paid, before any channel fee your payment app added.",
      "Already used this month: consumption recorded since the billing month began, because slab position carries across recharges.",
      "Fees already paid: tick this only when a receipt confirms demand and rent were deducted in an earlier recharge this month.",
      "Recoveries: emergency credit or arrears being clawed back, copied from the receipt, not estimated.",
    ],
    limits:
      "Meter firmware, tax bases and the order of deductions can differ by distributor and meter model, and balance codes for a specific model are unverified here. If the credit on your receipt differs from this page, trust the receipt and compare line by line: VAT first, then fees, then recoveries, then rebate.",
    faqs: [
      ["Why did my second recharge buy more units?", "Monthly fees such as demand and rent may already have been settled by the first recharge, so more of the second deposit became energy credit. The receipt shows which lines were taken."],
      ["Does a recharge restart the slab from zero?", "No. In this model the billing month accumulation decides the band, so a payment does not reset your position. Crossing 50 units can reprice the month from lifeline to the regular first band."],
      ["What is the rebate calculated on?", "On the positive credit remaining after VAT, fees and recoveries, at the published prepaid rebate rate. Postpaid calculations never receive this rebate."],
      ["My token was rejected. What now?", "Do not keep re-entering it. Confirm the meter number on the receipt, keep the token private, and contact your distributor with the transaction reference."],
    ],
    links: [["/services/prepaid", "Prepaid receipt guide"], ["/blog/prepaid-first-recharge", "First recharge reconciliation"], ["/blog/prepaid-versus-postpaid", "Prepaid versus postpaid over a month"]],
  },
  "bill-comparison": {
    intent:
      "Use this page to compare two billing periods fairly. Raw totals mislead when one period has 28 days and the other 31, or when guests, outages or a new appliance changed the household. The comparison scales the second period to the length of the first, then prices both with identical assumptions so the difference is consumption, not calendar.",
    formula:
      "Scaled units = period B units x days in A / days in B. Each total is then priced through the same slab schedule, demand, rent and VAT settings.",
    example:
      "310 units over 31 days and 300 units over 30 days are the same ten units a day, so the scaled comparison shows no real change even though the second bill looks smaller. By contrast, a genuine fall from 300 to 240 units in equal months cuts the energy charge from ৳2,367.00 to ৳1,821.00, a saving of ৳546.00 before demand, rent and VAT, because the removed units were the most expensive ones.",
    inputs: [
      "Units and days for both periods, taken from reading dates rather than the month name.",
      "The same sanctioned load, rent and VAT settings for both sides, even if one printed bill used different values.",
      "Notes on occupancy, outages and new appliances, kept beside the numbers so a difference has an explanation.",
    ],
    limits:
      "Scaling assumes consumption is spread evenly across days, which fails when a heatwave or a family visit sits in one period. Weather and occupancy are not priced by this page. Use it to decide whether a change is real, then investigate the cause with daily readings.",
    faqs: [
      ["Why scale by days at all?", "Because a 31 day bill should be about 3% higher than a 30 day bill at identical daily use. Without scaling, the calendar looks like a saving or a shock that never happened."],
      ["Should fixed charges be included?", "Include them identically on both sides. Demand and rent do not fall when usage falls, which is why a 20% unit reduction rarely cuts the payable total by 20%."],
      ["What if one month was estimated?", "Wait for the actual reading correction before drawing conclusions. An estimated month followed by a corrected month creates a false rise and fall pair."],
      ["How many months prove a saving?", "Two comparable months is a hint, three is evidence. Repeat in similar weather before treating a change as permanent."],
    ],
    links: [["/blog/seasonal-energy-management-bangladesh", "Seasonal comparison guide"], ["/energy-tips", "Measure one change over seven days"], ["/appliance-calculator", "Find which appliance moved"]],
  },
  "ips-calculator": {
    intent:
      "Use this page to estimate how long an IPS or inverter battery can carry a chosen set of loads during load shedding. The decision it supports is practical: which lights, fans and devices stay on, and for how many hours, before the battery reaches its cutoff.",
    formula:
      "Delivered watt-hours = volts x amp-hours x usable fraction x inverter efficiency. Runtime hours = delivered watt-hours / total running watts.",
    example:
      "A 12 V, 100 Ah battery stores a nominal 1,200 Wh. If half is usable and the inverter is 80% efficient, delivered energy is 480 Wh, which carries a 120 W load of lights and a fan for about four hours. Adding a 75 W fan to that load cuts runtime to roughly two and a half hours, which is why load choice matters more than small efficiency differences.",
    inputs: [
      "Battery volts and amp-hours from the battery label, summed correctly for series or parallel banks.",
      "Usable fraction: the share you are willing to discharge. Deeper discharge gives more runtime today and shorter battery life.",
      "Inverter efficiency and total running watts of everything that will actually be switched on, including the router and chargers.",
    ],
    limits:
      "Battery age, temperature, discharge rate and inverter standby consumption all shorten real runtime, and a battery that has lost capacity will not deliver its label amp-hours. Charging also costs grid units: delivering 12 units a month at 75% round-trip efficiency needs about 16 units from the wall.",
    faqs: [
      ["Why is my runtime shorter than the calculation?", "Usual causes are an aged battery, a lower usable fraction set by the cutoff, higher real loads than estimated, and inverter overhead. Measure one full discharge to calibrate your own numbers."],
      ["Can I run a fridge or AC on IPS?", "Only if the inverter surge rating and battery bank are sized for motor starting current. Runtime arithmetic alone does not prove the inverter can start the load."],
      ["Does IPS use increase my electricity bill?", "Yes. Charging losses mean the wall supplies more energy than the battery later delivers, so frequent long outages add measurable units."],
      ["What loads give the best value per watt-hour?", "LED lighting, a fan and phone charging. Heating and cooling loads drain a household bank quickly and are usually better left off the backup circuit."],
    ],
    links: [["/blog/ips-backup", "IPS runtime and recharge guide"], ["/blog/load-shedding-management-guide", "Load shedding planning"], ["/appliance-calculator", "Cost of the loads you back up"]],
  },
  "solar-calculator": {
    intent:
      "Use this page to test whether rooftop solar makes sense for your daytime consumption pattern before talking to installers. The key question is not how much the panels generate, but how much of that generation your home uses at the moment it is produced, because exported units are settled under separate net metering rules.",
    formula:
      "Monthly generation = array kW x peak sun hours per day x performance ratio x days. Saving is priced by removing self-used units from the top of your monthly consumption, where the expensive bands are.",
    example:
      "A 2 kW array at four peak sun hours and 75% performance generates about 180 units in 30 days. If the home uses half of that directly, 90 units come off a 300 unit month, cutting the energy charge from ৳2,367.00 to ৳1,548.00, a saving of ৳819.00 before upkeep. The other 90 generated units need export or storage accounting and should not be valued at the retail rate without a confirmed agreement.",
    inputs: [
      "Array size in kW and a realistic performance ratio that allows for heat, dust, wiring and inverter losses.",
      "Peak sun hours for your location and season, averaged over the month you are modelling.",
      "Self-use share: the fraction of generation consumed while the sun is up. Homes empty during the day score low here.",
      "Installed cost including mounting, wiring and approvals, plus monthly upkeep, for the payback estimate.",
    ],
    limits:
      "This page excludes financing cost, panel degradation, shading changes, export settlement timing and replacement parts. Simple payback divides cost by monthly saving and is a screening figure, not an investment return. Confirm net metering eligibility and export terms with your distributor before signing anything.",
    faqs: [
      ["Why does self-use matter more than generation?", "A self-used unit avoids buying at your highest slab price. An exported unit is credited under net metering settlement, which may be slower or valued differently."],
      ["What performance ratio should I use?", "Start near 75% for a typical rooftop and ask installers to justify any higher figure with shading and temperature assumptions in writing."],
      ["Does solar help during load shedding?", "A standard grid-tied system shuts down during outages for safety. Backup during cuts needs a hybrid inverter and battery, which changes the cost completely."],
      ["How do I compare installer quotes?", "Require the same array size, monthly generation profile, self-use assumption and itemised total from each, then run every quote through this page unchanged."],
    ],
    links: [["/blog/solar-panel-guide-bangladesh-homes", "Rooftop solar guide for homes"], ["/blog/solar-net-import", "Imports, exports and credits"], ["/services/saving", "Cut the bill before generating"]],
  },
  "electricity-bill-to-units": {
    intent:
      "Use this page backwards: you know the taka amount you can spend or the total on a bill, and you want the whole units that amount covers. It is the budgeting companion to the home calculator, useful for setting a monthly allowance or checking whether a printed total is plausible for your sanctioned load.",
    formula:
      "The page searches whole kWh values against the same rounded bill used everywhere on this site: slab energy, plus demand for your sanctioned load, plus rent, plus VAT. The answer is the largest whole unit count whose total does not exceed your amount.",
    example:
      "With 2 kW sanctioned load, zero rent and 5% VAT, ৳725.55 covers exactly 100 units: ৳607.00 energy plus ৳84.00 demand is ৳691.00, and 5% VAT on that base is ৳34.55. One more unit would push the total past the budget, so the page reports 100 units and the remaining paisa rather than rounding up.",
    inputs: [
      "Budget or bill total in taka, excluding old dues and late fees if you want units for this month only.",
      "Sanctioned load in kW from your connection papers, because demand is charged even at zero consumption.",
      "Meter rent and VAT as printed on your statement. The presets here are editable examples, not verified charges for every distributor.",
    ],
    limits:
      "If the amount includes arrears, adjustments or a minimum charge, the unit answer will be understated. Lifeline eligibility also matters: at or below 50 units an eligible home prices differently, so a small budget can cover more units than a simple division suggests.",
    faqs: [
      ["Why not just divide taka by the unit price?", "Because there is no single unit price. Demand, rent and VAT come off the top, and the remaining energy money buys units across several slab prices."],
      ["My bill total gives fewer units than printed. Why?", "Check whether the total includes prior dues, a late fee or a correction. Enter only this month charges, with the same load and rent, and compare again."],
      ["How do I set a monthly allowance?", "Work backwards from a high-use month, reserve the fixed charges first, then translate the remaining units into a daily reading target for mid-month checks."],
      ["Does the provider change the answer?", "All six distributors use the same reference residential schedule here. Your tariff code and printed rent matter more than the provider name."],
    ],
    links: [["/", "Forward calculator from units to taka"], ["/blog/hundred-unit-budget", "Budget ladder for 100 to 500 units"], ["/bangladesh-electricity-rates-2026", "Current slab table"]],
  },
};
export const serviceGuides: Record<string, Guide> = {
  assistant: {
    intent: "Ask a billing question in English, Bangla or Banglish and get an answer from the local reference library, with the calculation shown. This page explains and points to evidence; it does not access your account or change anything with your distributor.",
    formula: "Answers combine the June 2026 LT-A schedule, dated official sources and the same central calculation engine as every calculator on this site.",
    example: "Ask what 100 units cost and the answer rebuilds the month: 75 x ৳5.26 + 25 x ৳8.50 = ৳607.00 energy, then demand, rent and VAT on top, so you can compare each line with your statement.",
    inputs: ["Your units or readings", "Sanctioned load and meter rent from the bill", "The first line that looks wrong, without account or meter numbers"],
    limits: "Meter codes, exact service boundaries and later tariff orders are labelled unverified where no dated source was found. For outages, payments and account changes, use the distributor printed on your bill.",
    faqs: [["Can it read my bill photo?", "No. Type the figures instead, and leave out names, phone numbers, meter IDs and account numbers."], ["Why does it ask for sanctioned load?", "Demand charge depends on sanctioned kW, so a units-only answer would understate most bills."], ["Are answers stored?", "Calculations run in your browser. Saved summaries stay on this device and can be cleared in the footer."]],
    links: [["/services/bill", "Understand your bill"], ["/faq", "Frequently asked questions"], ["/methodology", "Calculation methodology"]],
  },
  finder: {
    intent: "Identify which distributor supplies your home so complaints, payments and connection work go to the right office. The statement heading is the strongest evidence; geography alone misleads in Dhaka, where DPDC, DESCO and numbered rural societies sit close together.",
    formula: "Match the printed distributor name first, then the society number for Palli Bidyut, then the office on your last receipt. Only use location as a cross-check.",
    example: "Two homes in the same Cumilla neighbourhood can belong to different PBS societies with separate offices and directories. The society number on the statement, not the district name, decides where a complaint belongs.",
    inputs: ["Distributor name exactly as printed", "PBS society number if present", "Tariff code and connection type, kept private"],
    limits: "Exact service-area boundaries are unverified here and change with network work. Confirm with the office before travelling, and never share account credentials with anyone claiming to identify your supplier.",
    faqs: [["I just moved in. Who supplies me?", "Read the meter plate and any previous bill left at the home, then confirm the society or distributor office with the opening reading and handover date."], ["Can I choose a cheaper distributor?", "No. Supply follows the network serving your premises, and residential LT-A pricing here is the same reference schedule for all six."], ["What if the heading and the app disagree?", "Trust the printed statement and ask the office to correct the record, keeping the complaint reference."]],
    links: [["/services/hotlines", "Helplines and complaints"], ["/blog/pbs-first-bill", "First Palli Bidyut bill"], ["/services/connections", "Connection paperwork"]],
  },
  hotlines: {
    intent: "Reach the right electricity office quickly for a power cut, a billing problem or a safety concern, with the information the operator will ask for already in hand. Choosing the distributor printed on your bill avoids being redirected between call centres.",
    formula: "Prepare first: distributor name, area, reading dates, the disputed line, and a complaint reference from any earlier call. Keep account identifiers for the official channel only.",
    example: "For a sudden bill rise, a caller who can state the two reading dates, the units and the first line that differs gets a specific answer. A caller with only the total usually gets a general explanation and a second call.",
    inputs: ["Distributor from the statement heading", "Reading dates and units for billing questions", "Location and time the outage began for supply faults"],
    limits: "Call charges, service hours and numbers can change, and hours or costs marked unconfirmed should be checked on the official site. For a fallen line or sparking equipment, keep people away and use emergency channels first.",
    faqs: [["What should I never share on a call?", "One-time codes, payment passwords and full card details. A genuine office does not need them to log a complaint."], ["How do I track a complaint?", "Ask for the reference number and the expected response time before ending the call, and quote it on every follow-up."], ["The number does not answer. Now what?", "Use the distributor website or local office with the same prepared details, and keep dated notes of each attempt."]],
    links: [["/services/dispute", "Prepare a bill complaint"], ["/services/finder", "Who supplies my electricity"], ["/blog/unexpected-bill-increase", "Diagnose a sudden increase"]],
  },
  bill: {
    intent: "Read a postpaid statement from the meter register to the payable amount, line by line, so a difference can be located instead of argued about in total. This page is the explanation companion to the calculators: it shows where each taka figure comes from.",
    formula: "Payable = slab energy + demand (sanctioned kW x ৳42) + meter rent + VAT on the taxable base + prior dues - payments and credits.",
    example: "A 100 unit month at 2 kW gives ৳607.00 energy and ৳84.00 demand. With an illustrative ৳40 rent, the subtotal is ৳731.00 and 5% VAT adds ৳36.55, for ৳767.55 before dues or payments. Each line can be checked against the printed bill in order.",
    inputs: ["Opening and closing readings with dates", "Sanctioned load and tariff code", "Rent, VAT, dues and payments as printed"],
    limits: "Minimum charges, estimated readings, corrections and provider rounding can move the payable amount away from a clean model month. Rent and VAT here are editable examples unless your statement confirms them.",
    faqs: [["Which line should I check first?", "Units, because every later line scales from them. Then demand, then the VAT base, then dues and credits."], ["Why is demand charged when I used little?", "Demand follows sanctioned load, not consumption, unless an exemption applies to your connection."], ["What does an estimated reading change?", "It shifts units between months. Judge the pair of months together after the actual reading correction."]],
    links: [["/meter-reading-calculator", "Calculate units from readings"], ["/blog/electricity-bill-analysis-guide", "Bill analysis guide"], ["/services/dispute", "If a line is wrong"]],
  },
  prepaid: {
    intent: "Understand a prepaid meter month: deposits in, deductions out, and the slab position that decides what the next recharge buys. This page explains the receipt; the prepaid calculator reconciles your own numbers.",
    formula: "Credit = deposit - included VAT - unsettled monthly fees - recoveries + rebate on the remainder. Energy is then debited through the slabs as consumption accumulates in the billing month.",
    example: "A ৳1,000 deposit at 5% VAT contains ৳47.62 tax. After ৳84 demand and illustrative ৳40 rent, the 0.5% rebate brings credit to ৳832.52. The same deposit later in a heavy month buys fewer units because the next units sit in higher bands.",
    inputs: ["Recharge receipts in date order", "Month-to-date consumption", "Emergency credit or recovery lines, copied exactly"],
    limits: "Token entry, balance codes and deduction order vary by meter model and are unverified here for any specific device. Never share a token, open a meter cover or try undocumented codes; ask your distributor.",
    faqs: [["Why do fees appear on the first recharge?", "Monthly demand and rent are commonly settled from the first deposit of the month, which is why later recharges can buy more energy."], ["Does unused credit expire at month end?", "Credit generally carries while slab position resets with the new billing month. Confirm the rule for your meter with the distributor."], ["How do I compare prepaid with postpaid?", "Reconcile opening credit, net vend credits and closing credit over the same dates instead of comparing deposit totals."]],
    links: [["/prepaid-calculator", "Reconcile a recharge"], ["/blog/prepaid-versus-postpaid", "Complete month comparison"], ["/services/hotlines", "Token or meter problems"]],
  },
  dispute: {
    intent: "Turn a bill that looks wrong into a specific, private complaint your electricity office can act on. The goal is evidence: dates, readings and the first line that differs, in English or Bangla, without exposing account identifiers in public.",
    formula: "Daily use = units / elapsed days. Compare daily use across months first, then price the disputed month line by line to find where your figure and the bill separate.",
    example: "A jump from 180 to 270 units in equal 30 day months is three extra units a day, equivalent to a continuous 125 W load or a 1,500 W load for two hours daily. That framing tells you which new schedule could explain it, and whether to dispute or investigate at home first.",
    inputs: ["Two or three months of reading dates and units", "The first differing line and your figure for it", "Notes on guests, outages, new appliances or estimated readings"],
    limits: "A higher total alone cannot establish theft or a faulty meter. Only the distributor can test a meter, correct an account or adjust a bill, and this site cannot submit a complaint for you.",
    faqs: [["What should I remove before sharing figures?", "Names, phone numbers, addresses, meter IDs, account numbers and payment codes. The arithmetic travels without them."], ["Should I pay while disputing?", "Ask the office how payment affects the disputed amount and any late fee, and keep the reference and receipts together."], ["What evidence helps most?", "Dated readings at the same hour over several days, plus the printed bill lines. Photograph the register for your own record."]],
    links: [["/blog/unexpected-bill-increase", "Diagnose the increase first"], ["/services/hotlines", "Complaint channels"], ["/corrections", "Report an error on this site"]],
  },
  connections: {
    intent: "Prepare connection paperwork before visiting an office: new supply, load change, name change, reconnection or closure. A printable checklist matched to your distributor and connection type prevents repeat trips for missing documents.",
    formula: "Separate power from energy in every application: sanctioned load in kW describes capacity, while monthly units describe use. A load list sums device watts; it does not predict the bill.",
    example: "Four 75 W fans and a 1,000 W heater sum to 1,300 W of nameplate input, or 1.3 kW, yet one fan running eight hours uses only 0.6 kWh. Offices assess the first figure; your bill follows the second.",
    inputs: ["Distributor and connection type", "Device load list with watts", "Ownership or tenancy papers the office specifies"],
    limits: "Document requirements, deposits and timelines are set by the distributor and the Power Division checklist, and can change. This site collects no documents; use official channels only and keep originals with you.",
    faqs: [["Does my load list decide approved load?", "No. The distributor confirms sanctioned load and phase after assessing the premises and network."], ["What do I need for a name change?", "Ask which authority or succession papers your office accepts for inheritance, tenancy or transfer cases before visiting."], ["How do I close or reconnect?", "Request a dated final reading and a dues breakdown, and keep old closing and new opening readings for any meter change."]],
    links: [["/blog/connection-load-list", "Preparing a load list"], ["/services/finder", "Find your distributor"], ["/appliance-calculator", "Estimate running costs"]],
  },
  saving: {
    intent: "Cut the bill by measurement rather than by buying first. This page ranks changes by units removed from the top of your month, where each unit is most expensive, and separates genuine savings from calendar effects.",
    formula: "Monthly saving in units = watts avoided x hours avoided x days / 1,000. Taka saving is the difference between pricing the whole month before and after, not units times an average rate.",
    example: "Replacing four 60 W lamps used five hours daily with 9 W LEDs cuts use from 36 to 5.4 units, removing 30.6 units. In a 300 unit month those units come off the ৳9.10 band, so the energy saving is about ৳278.46 before VAT, far more than the same units saved in a lifeline month.",
    inputs: ["Daily readings for a baseline week", "Appliance hours by room", "Your current monthly units, to locate the slab you are saving from"],
    limits: "Comfort, occupancy and weather confound every before-and-after test. A saving measured in a mild week may vanish in a heatwave, and efficient equipment only pays back if the hours it replaces were real.",
    faqs: [["What should I change first?", "The largest watt-hour load you can reduce without losing comfort, usually cooling hours, water heating or always-on standby clusters."], ["Do smart plugs save money?", "Only if avoided standby exceeds the controller and hub consumption. Measure both sides before buying more."], ["Why did my bill not fall after saving units?", "Check billing days, fixed charges and slab position. Fewer units in a longer period can still produce a similar total."]],
    links: [["/energy-tips", "Seven day saving protocol"], ["/appliance-calculator", "Rank your appliances"], ["/blog/led-lighting", "Which lamps to replace first"]],
  },
  rates: {
    intent: "Search the June 2026 retail tariff by class and voltage, including residential, irrigation, commercial and time-of-use supply, with the official orders behind every row. This page is the reference; the rates article explains the residential table in plain language.",
    formula: "Residential LT-A prices only the excess in each higher band, except that eligible homes at or below 50 units use the lifeline row for the whole month. Demand is charged per sanctioned kW separately.",
    example: "At 76 units the energy charge is 75 x ৳5.26 + 1 x ৳8.50 = ৳403.00. Applying ৳8.50 to all 76 units would overstate the bill, which is the most common slab mistake this site corrects.",
    inputs: ["Tariff code from your statement", "Voltage level and connection class", "Peak and off-peak registers where timed billing applies"],
    limits: "The June 2026 schedule remains subject to later orders; documents were checked 22 December 2026 and later changes are unverified here. Bulk and transmission charges belong to other supply stages and are not retail prices.",
    faqs: [["Which class is a home?", "Usually LT-A residential. A shop, pump or workshop on the same premises may belong to a different class and meter."], ["Why two June orders?", "The 4 June correction restored earlier lifeline and first band prices for the June billing month, replacing part of the 3 June schedule."], ["Where is the official source?", "The BERC retail order and correction PDFs linked from the rates evidence section on this site."]],
    links: [["/bangladesh-electricity-rates-2026", "Residential rates explained"], ["/tariff-sources", "Tariff sources"], ["/tariff-history", "Order history"]],
  },
};
export const energyGuide: [string, string][] = [
  ["Why this page is different from the blog", "The blog explains individual appliances and bill lines. This page is a measurement protocol: one household, seven days, one change, and a decision rule for whether the change worked. Nothing here requires buying equipment. If a tip cannot be verified with your own meter readings within a week, it does not belong in the protocol."],
  ["Set up the week before day one", "Choose the reading hour you can keep, ideally when the home is in its usual evening state. Photograph the register for your own record, note the multiplier if your bill prints one, and start a simple log with four columns: date, reading, who was home, and anything unusual such as guests, outages or a pump running longer than usual. The log is what turns a lower reading into evidence instead of a guess."],
  ["Pick one change with a predicted size", "Estimate the change before testing it. Reducing a 75 W fan by four hours a day should remove 0.3 units daily, or nine units over a 30 day month. Shortening a 1,000 W water heater by 30 powered minutes a day removes 15 units a month. If the predicted effect is smaller than your normal daily variation, choose a bigger change or a longer test, because the meter cannot prove a saving hidden inside fridge and pump noise."],
  ["Price the saving from the top of the month", "Units removed come off your highest slab first. In a 300 unit month, nine fewer units save about 9 x ৳9.10 = ৳81.90 in energy before VAT. In a 60 unit month the same nine units save roughly 9 x ৳5.26 = ৳47.34. This is why identical habits are worth different money in different homes, and why the comparison calculator prices whole months instead of multiplying by an average rate."],
  ["Control the confounders you can", "Keep occupancy and cooling as steady as the week allows, and write down what you could not control. A guest room AC, a wedding week, monsoon laundry moving indoors or a long outage with IPS recharging afterwards can each swamp the change being tested. When the log shows such a day, extend the test rather than deleting the day silently."],
  ["Decide, then stack the next change", "Compare the daily average of the test days with the baseline days. If the fall matches your prediction within a reasonable margin, keep the change and start the next one from the new baseline. If it does not, check the duty assumption first: thermostats, inverter ACs and fridges rarely draw label watts continuously, so runtime changes often save less, or occasionally more, than the simple product suggests."],
  ["When saving stops being the answer", "If daily use is already lean and the bill still shocks, the problem may be billing days, an estimated reading correction, old dues, a shared meter allocation or the wrong tariff class. Those are diagnosis problems, not habits. Use the bill analysis guide and the dispute checklist before cutting comfort further."],
];
