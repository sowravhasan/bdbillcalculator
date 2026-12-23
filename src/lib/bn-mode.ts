// In-page Bangla mode: preserves all 75 canonical URLs (no /bn/* routes).
// The dictionary is lazy-loaded only when a visitor chooses বাংলা, so the
// English bundle is unchanged. Server HTML stays English for SEO; this
// layer translates visible text/attributes/title in the browser and keeps
// translating dynamic calculator/desk output via MutationObserver.
// Coverage is audited by scripts/bn-audit.mjs (npm run check:bn).
type Dict = Record<string, string>;
let dict: Dict | null = null;
let patterns: [RegExp, string][] = [];
let observer: MutationObserver | null = null;
let applying = false;
const originals = new WeakMap<Text, string>();
const translated = new WeakMap<Text, string>();
const attrOriginals = new WeakMap<Element, Map<string, string>>();
let titleOriginal = "";
const ATTRS = ["alt", "aria-label", "title", "placeholder"];
const bnDigits = (s: string) =>
  s.replace(/\d/g, (c) => "০১২৩৪৫৬৭৮৯"[+c]);

export function translateString(input: string): string | null {
  if (!dict) return null;
  const core = input.trim();
  if (!core) return null;
  if (dict[core]) return input.replace(core, dict[core]);
  for (const [re, template] of patterns) {
    const m = core.match(re);
    if (m) {
      const out = template.replace(/\$(\d)/g, (_, i) => m[+i] ?? "");
      return input.replace(core, bnDigits(out));
    }
  }
  return null;
}

function applyNode(node: Text) {
  const current = node.nodeValue ?? "";
  if (translated.get(node) === current) return;
  const original =
    originals.get(node) === current || !originals.has(node)
      ? current
      : current; // React re-rendered new English: treat as new original
  originals.set(node, original);
  const out = translateString(original);
  if (out && out !== current) {
    translated.set(node, out);
    node.nodeValue = out;
  }
}
function applyAttrs(el: Element) {
  for (const attr of ATTRS) {
    const value = el.getAttribute(attr);
    if (!value) continue;
    let map = attrOriginals.get(el);
    if (!map) attrOriginals.set(el, (map = new Map()));
    if (!map.has(attr)) map.set(attr, value);
    const out = translateString(map.get(attr)!);
    if (out && out !== value) el.setAttribute(attr, out);
  }
}
export function applyBangla() {
  if (!dict || applying) return;
  applying = true;
  try {
    if (!titleOriginal) titleOriginal = document.title;
    const title = translateString(titleOriginal);
    if (title) document.title = title;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (n) =>
          n.parentElement?.closest("script,style,noscript,textarea")
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      },
    );
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    nodes.forEach(applyNode);
    document
      .querySelectorAll("[alt],[aria-label],[title],[placeholder]")
      .forEach(applyAttrs);
    document.documentElement.lang = "bn";
  } finally {
    applying = false;
  }
}
export async function enableBangla() {
  if (!dict) {
    const [ui, pages, articles, generated, pats] = await Promise.all([
      import("../../data/bn/ui.json"),
      import("../../data/bn/pages.json"),
      import("../../data/bn/articles.json"),
      import("../../data/bn/generated.json"),
      import("../../data/bn/patterns.json"),
    ]);
    dict = {
      ...(generated.default as Dict),
      ...(ui.default as Dict),
      ...(pages.default as Dict),
      ...(articles.default as Dict),
    };
    patterns = (pats.default as [string, string][]).map(([re, t]) => [
      new RegExp(re),
      t,
    ]);
  }
  applyBangla();
  if (!observer) {
    let queued = false;
    observer = new MutationObserver(() => {
      if (applying || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        applyBangla();
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }
}
export function disableBangla() {
  observer?.disconnect();
  observer = null;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const original = originals.get(node);
    if (original !== undefined && node.nodeValue !== original)
      node.nodeValue = original;
    translated.delete(node);
  }
  document
    .querySelectorAll("[alt],[aria-label],[title],[placeholder]")
    .forEach((el) => {
      const map = attrOriginals.get(el);
      if (map) for (const [attr, value] of map) el.setAttribute(attr, value);
    });
  if (titleOriginal) document.title = titleOriginal;
  document.documentElement.lang = "en";
}
