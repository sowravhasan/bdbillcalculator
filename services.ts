export const tasks = [
  [
    "bill",
    "Understand your bill",
    "Read a sample statement from the meter register to the payable amount. Check each line with the bilingual glossary.",
    "বিল বুঝুন",
  ],
  [
    "prepaid",
    "Prepaid meters",
    "Reconcile the money paid, earlier deductions and usable credit before making a second recharge.",
    "প্রিপেইড মিটার",
  ],
  [
    "dispute",
    "Bill too high or wrong?",
    "Compare daily consumption and prepare a private English or Bangla complaint for your electricity office.",
    "বিল বেশি বা ভুল?",
  ],
  [
    "connections",
    "Connections & paperwork",
    "Make a printable application checklist for your distributor and connection type.",
    "সংযোগ ও কাগজপত্র",
  ],
  [
    "saving",
    "Cut your bill",
    "Test an appliance schedule against household consumption and see which tariff bands change.",
    "খরচ কমান",
  ],
  [
    "rates",
    "Rates & official sources",
    "Search June 2026 retail prices by class and voltage, including irrigation, shops and time-of-use supply.",
    "দর ও সরকারি সূত্র",
  ],
];
export const servicePages: Record<string, string[]> = {
  services: [
    "Electricity services in Bangladesh",
    "Choose a task or ask a question in English, বাংলায় or Banglish. No account or document upload required.",
  ],
  "services/assistant": [
    "Ask the electricity guide",
    "Get bilingual answers from a local reference library. Check calculations, evidence and the next practical step.",
  ],
  "services/finder": [
    "Who supplies my electricity?",
    "Identify a distributor from the statement heading or check the Bangladesh rural electricity society directory.",
  ],
  "services/hotlines": [
    "Electricity helplines and complaints",
    "Choose the distributor printed on your bill. Call charges and service hours may vary.",
  ],
  ...Object.fromEntries(tasks.map(([k, t, d]) => ["services/" + k, [t, d]])),
};
