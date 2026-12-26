# BD Bill Calculator

[Open the calculator](https://bdbillcalculator.netlify.app/) · English / বাংলা · Built by [Sowrav Hasan](https://sowravhasan.pages.dev/)

BD Bill Calculator helps households in Bangladesh estimate their electricity bill, understand prepaid deductions, and plan how much electricity they can use on a monthly budget. It shows how the cost of electricity, demand charges, meter rent, and VAT contribute to the total.

## How to use it

1. Choose a mode based on what you have, such as a meter reading, a prepaid receipt, or a budget in taka.
2. Select your distributor and review the settings for your connection. Use the billing period, sanctioned load, meter rent, and VAT from your statement where applicable.
3. Change an input to see the estimate update. Open the slab breakdown to see how units are priced, or use PDF, CSV, or Print to keep a copy of the bill estimate.

| Mode | What to enter | What you can learn |
| --- | --- | --- |
| Units | Monthly consumption in kWh and, optionally, your printed bill total | See which charges account for the difference between the energy cost and the amount due. |
| Meter | Previous and current readings, plus the meter multiplier | Check how many units you used between readings. |
| Appliances | Watts, quantity, hours per day, and days used | See which appliances contribute most to consumption and try a shorter schedule. |
| Recharge | Prepaid top-up amount and units already used this month | Estimate how much of the payment goes toward electricity after deductions. |
| Compare | Units and billing days for two periods | Check whether a higher bill coincides with higher usage or a longer billing period. |
| Budget | A monthly spending limit in taka | Turn a spending goal into an estimated allowance in kWh. |

The distributor menu includes BPDB, DESCO, DPDC, BREB / Palli Bidyut, WZPDCL, and NESCO.

## What a 100-unit bill can look like

Try **Units** with BPDB, residential postpaid, 100 kWh over 30 days, and a sanctioned load of 2 kW. Under the calculator’s June 2026 LT-A example, with no meter rent, arrears, or adjustments, the estimate is **৳725.55**.

| Charge | Amount |
| --- | ---: |
| Electricity used | ৳607.00 |
| Demand charge at ৳42 per kW × 2 kW | ৳84.00 |
| Example VAT at 5% of ৳691.00 | ৳34.55 |
| **Estimated total** | **৳725.55** |

In this example, the total is ৳118.55 above the energy charge. If you want to see what cutting consumption could save, compare 100 and 90 kWh with the same settings. The energy charge changes while the demand charge stays the same.

These figures illustrate the calculator’s assumptions. Your distributor’s statement determines what you owe. Check the [calculation method](https://bdbillcalculator.netlify.app/methodology) and use your actual charges when comparing bills.

## Developer note

Built with Next.js and TypeScript and hosted on Netlify. Run `npm ci` and `npm run dev` for local development. Run `npm run build` to generate `out/` and `npm run preview` to inspect the production build. After building, run `npm run check:bn` and `npm run check:headers` to check Bangla coverage and security headers.

## Creator

Designed and built by **Sowrav Hasan**, an AI automation and web developer based in Bangladesh, to help households understand their bills and make informed decisions about electricity use.

[Portfolio](https://sowravhasan.pages.dev/) · [GitHub](https://github.com/sowravhasan) · [Pixira](https://pixira.pages.dev/)
