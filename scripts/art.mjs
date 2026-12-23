import sharp from "sharp";
import fs from "node:fs";
import { createRequire } from "node:module";
const lucide = createRequire(import.meta.url)("lucide-react");
const dir = "public/";
fs.mkdirSync(dir + "art", { recursive: true });
const mark =
  '<rect width="64" height="64" rx="16" fill="#092b40"/><path d="M10 40a23 23 0 1 1 44 0M32 12v5M14 23l4 3M50 23l-4 3" fill="none" stroke="#49e7c2" stroke-width="4" stroke-linecap="round"/><path fill="#fff" d="M38 18 20 39h11l-5 16 19-23H34z"/>';
const svg = (w, h, x) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 ' +
  w +
  " " +
  h +
  '">' +
  x +
  "</svg>";
for (const [name, color] of Object.entries({
  logo: "#102345",
  dark: "white",
  mono: "black",
  symbol: "",
  favicon: "",
  compact: "",
})) {
  const data = svg(
    color ? 405 : 64,
    64,
    (name === "mono"
      ? mark.replace("#092b40", "black").replace("#49e7c2", "white")
      : mark) +
      (color
        ? '<text x="79" y="44" font-family="Arial" font-weight="bold" font-size="37" fill="' +
          color +
          '">BD Bill Calculator</text>'
        : ""),
  );
  fs.writeFileSync(dir + name + ".svg", data);
  await sharp(Buffer.from(data), { density: 576 })
    .png()
    .toFile(dir + name + ".png");
}
const chunks = [];
for (const n of [16, 32, 48, 180, 192, 512]) {
  const png = await sharp(dir + "symbol.png")
    .resize(n, n)
    .toBuffer();
  fs.writeFileSync(dir + n + ".png", png);
  if (n <= 48) chunks.push(png);
}
const head = Buffer.alloc(54);
head[2] = 1;
head[4] = 3;
let offset = 54;
chunks.forEach((b, i) => {
  const o = 6 + i * 16;
  head[o] = head[o + 1] = [16, 32, 48][i];
  head[o + 4] = 1;
  head[o + 6] = 32;
  head.writeUInt32LE(b.length, o + 8);
  head.writeUInt32LE(offset, o + 12);
  offset += b.length;
});
fs.writeFileSync(dir + "favicon.ico", Buffer.concat([head, ...chunks]));
await sharp(dir + "symbol.png")
  .resize(360)
  .extend({ top: 76, left: 76, right: 76, bottom: 76, background: "#092b40" })
  .flatten({ background: "#092b40" })
  .toFile(dir + "maskable.png");
const icons = {
  Shop: "Store",
  Receipt: "ReceiptText",
  Fridge: "Refrigerator",
  Cooker: "CookingPot",
  Battery: "BatteryCharging",
  Bulb: "Lightbulb",
  Sun: "Sun",
  AC: "AirVent",
  Plug: "PlugZap",
  Panel: "SunMedium",
  Meter: "Gauge",
  Steps: "ChartNoAxesCombined",
  Card: "CreditCard",
  Chart: "ChartColumn",
  Fan: "Fan",
  PC: "Monitor",
  Washer: "WashingMachine",
  Pump: "Droplets",
  Heater: "Heater",
};
const lines = fs
  .readFileSync("data/cases.txt", "utf8")
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split("|"));
for (const [i, [slug, cat, key, title, a, x, y]] of lines.entries()) {
  const node = lucide[icons[key]].render({ size: 24 }, null).props.icon.node;
  const art = node
    .map(
      ([tag, props]) =>
        "<" +
        tag +
        " " +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("");
  const color = ["#134cbf", "#08695d", "#633aa6", "#9d4129", "#1a5072"][i % 5];
  let shapes =
    '<rect width="1200" height="630" fill="' +
    color +
    '"/><circle cx="290" cy="315" r="360" fill="#ffffff0d"/><circle cx="290" cy="315" r="212" fill="#ffffff18"/><g transform="translate(142,165) scale(12)" stroke="#fff" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4">' +
    art +
    "</g>";
  shapes +=
    '<g font-family="Arial" fill="white" font-weight="bold"><text x="614" y="182" font-size="44">' +
    cat.toUpperCase() +
    " / " +
    String(i + 1).padStart(2, "0") +
    "</text>";
  [x, y].forEach((v, j) => {
    shapes +=
      '<rect x="618" y="' +
      (232 + j * 124) +
      '" width="' +
      (442 * v) / Math.max(x, y) +
      '" height="28" rx="12" fill="' +
      (j ? "#bdff82" : "#89deff") +
      '"/><text x="618" y="' +
      (305 + j * 124) +
      '" font-size="33">' +
      v +
      (slug === "connection-load-list"
        ? " W"
        : key === "Shop"
          ? " reading"
          : " kWh") +
      "</text>";
  });
  const buf = Buffer.from(svg(1200, 630, shapes + "</g>"));
  await sharp(buf)
    .webp()
    .toFile(dir + "art/blog-" + slug + ".webp");
  await sharp(buf)
    .resize(600)
    .avif()
    .toFile(dir + "art/blog-" + slug + ".avif");
}
await sharp(
  Buffer.from(
    svg(
      1200,
      630,
      '<rect width="1200" height="630" fill="#102345"/><g transform="translate(106,230) scale(2.6)">' +
        mark +
        '</g><text x="310" y="342" font-family="Arial" font-weight="bold" fill="white" font-size="88">BD Bill Calculator</text>',
    ),
  ),
)
  .jpeg()
  .toFile(dir + "assets/images/bdbillcalculator.jpg");
