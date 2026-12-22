"use client";
import { useState, useEffect, useRef } from "react";
import { Menu, Moon, Sun, X, ChevronDown } from "lucide-react";
import { num, bill } from "./engine";
import { enableBangla, disableBangla } from "./bn-mode";
const nav = [
  "/",
  "/bangladesh-electricity-rates-2026",
  "/services",
  "/energy-tips",
  "/blog",
  "/about",
  "/contact",
];
export function Header({ path, tools }: { path: string; tools: string[][] }) {
  const bn = path === "bn",
    [open, O] = useState(false),
    [night, D] = useState(false),
    [bangla, setBangla] = useState(bn),
    toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (bn) return;
    try {
      if (localStorage.bdLang === "bn") {
        setBangla(true);
        // Wait for load + idle so lazy components finish hydrating first;
        // translating their text earlier causes React hydration mismatches.
        const start = () => {
          if ("requestIdleCallback" in window)
            requestIdleCallback(() => void enableBangla(), { timeout: 3000 });
          else setTimeout(() => void enableBangla(), 1200);
        };
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
      }
    } catch {}
  }, [bn]);
  const switchLang = () => {
    const next = !bangla;
    setBangla(next);
    try {
      localStorage.bdLang = next ? "bn" : "en";
    } catch {}
    if (next) void enableBangla();
    else disableBangla();
  };
  useEffect(() => {
    try {
      D(localStorage.theme === "dark");
      document.documentElement.classList.toggle(
        "night",
        localStorage.theme === "dark",
      );
    } catch {}
  }, []);
  useEffect(() => {
    const contents = document.querySelectorAll<HTMLElement>("main, footer");
    contents.forEach((el) => {
      el.inert = open;
    });
    if (open) document.querySelector<HTMLElement>("header nav a")?.focus();
    const resize = () => {
      if (innerWidth > 1100) O(false);
    };
    window.addEventListener("resize", resize);
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        O(false);
        if (open) toggle.current?.focus();
        document.querySelector("header details")?.removeAttribute("open");
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
      contents.forEach((el) => {
        el.inert = false;
      });
    };
  }, [open]);
  return (
    <header>
      <div className="wrap bar">
        <a href={bn ? "/bn" : "/"} className="brand">
          <img src="/symbol.svg" alt="" width="36" height="36" />
          BD Bill Calculator
        </a>
        <nav className={open ? "open" : ""}>
          {nav.map((url, i) => (
            <span key={url}>
              {i === 1 && (
                <details>
                  <summary>
                    {bn ? "ক্যালকুলেটর" : "Calculators"} <ChevronDown />
                  </summary>
                  <div>
                    {tools.map(([u, name], j) => (
                      <a key={u} href={"/" + u}>
                        {bn
                          ? [
                              "রিডিং",
                              "যন্ত্র",
                              "রিচার্জ",
                              "তুলনা",
                              "আইপিএস",
                              "সৌরবিদ্যুৎ",
                              "টাকা থেকে ইউনিট",
                            ][j] + " (EN)"
                          : name}
                      </a>
                    ))}
                  </div>
                </details>
              )}
              <a
                aria-current={url === "/" + path ? "page" : undefined}
                href={bn && !i ? "/bn" : url}
              >
                {
                  (bn
                    ? [
                        "হোম",
                        "দর",
                        "সেবা",
                        "সাশ্রয়",
                        "ব্লগ",
                        "পরিচিতি",
                        "যোগাযোগ",
                      ]
                    : [
                        "Home",
                        "Rates",
                        "Services",
                        "Energy Tips",
                        "Blog",
                        "About",
                        "Contact",
                      ])[i]
                }
              </a>
            </span>
          ))}
        </nav>
        <div className="flex items-center">
          {bn ? (
            <a
              className="lang"
              href="/"
              onClick={() => {
                try {
                  localStorage.bdLang = "en";
                } catch {}
              }}
            >
              EN
            </a>
          ) : (
            <button
              type="button"
              className="lang"
              aria-label={bangla ? "Switch to English" : "বাংলায় দেখুন"}
              aria-pressed={bangla}
              onClick={switchLang}
            >
              {bangla ? "EN" : "বাংলা"}
            </button>
          )}
          <button
            aria-label={bn ? "থিম" : "Toggle dark mode"}
            onClick={() => {
              try {
                localStorage.theme = night ? "light" : "dark";
              } catch {}
              document.documentElement.classList.toggle("night", !night);
              D(!night);
            }}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          <button
            aria-expanded={open}
            aria-label={bn ? "মেনু" : "Menu"}
            className="menu"
            ref={toggle}
            onClick={() => O(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Clear({ bn }: { bn: boolean }) {
  return (
    <button
      onClick={() => {
        localStorage.removeItem("bdCompare");
        localStorage.removeItem("darkMode");
        localStorage.removeItem("bdb");
        localStorage.removeItem("theme");
      localStorage.removeItem("bdLang");
        location.reload();
      }}
    >
      {bn ? "সংরক্ষিত তথ্য ও পছন্দ মুছুন" : "Clear saved estimates and preferences"}
    </button>
  );
}
export function Reading() {
  const [v, V] = useState(0);
  useEffect(() => {
    const update = () =>
      V(scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <progress aria-label="Reading progress" value={v} max="1" />
      <button
        onClick={() =>
          navigator.share
            ? navigator.share({ url: location.href }).catch(() => {})
            : navigator.clipboard
                .writeText(location.href)
                .then(() => alert("Link copied"))
        }
      >
        Share article
      </button>
    </>
  );
}
export type Card = {
  title: string;
  path: string;
  category: string;
  minutes: number;
  date: string;
};
export function Cards({
  posts,
  search = false,
}: {
  posts: Card[];
  search?: boolean;
}) {
  const [q, Q] = useState(""),
    [cat, C] = useState(""),
    [page, P] = useState(0),
    [sort, S] = useState(false);
  const rows = posts
    .filter(
      (p) =>
        (!cat || cat === p.category) &&
        (p.title + " " + p.category)
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort
        ? a.title.localeCompare(b.title)
        : (b.date || "2026").localeCompare(a.date || "2026"),
    );
  return (
    <>
      {search && (
        <div className="filters">
          <label>
            Search articles
            <input
              type="search"
              value={q}
              onChange={(e) => {
                Q(e.target.value);
                P(0);
              }}
            />
          </label>
          <label>
            Topic
            <select
              onChange={(e) => {
                C(e.target.value);
                P(0);
              }}
            >
              <option value="">All topics</option>
              {[...new Set(posts.map((p) => p.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Order
            <select
              onChange={(e) => {
                S(!!e.target.selectedIndex);
                P(0);
              }}
            >
              <option>Newest first</option>
              <option>Title A to Z</option>
            </select>
          </label>
        </div>
      )}
      <div className="cards">
        {rows.slice(page * 9, page * 9 + 9).map((p) => (
          <a key={p.path} href={"/" + p.path}>
            <img
              loading="lazy"
              width="600"
              height="315"
              src={"/art/" + p.path.replace("/", "-") + ".avif"}
              alt=""
            />
            <div>
              <small>
                {p.category} · {p.minutes} min
              </small>
              <h3>{p.title}</h3>
              <small>Sowrav Hasan · {p.date || "Prepared 22 Dec 2026"}</small>
            </div>
          </a>
        ))}
      </div>
      {!rows.length && (
        <p>No matches. Try a shorter phrase or choose All topics.</p>
      )}
      {rows.length > 9 && (
        <div className="line">
          <button disabled={!page} onClick={() => P(page - 1)}>
            Previous
          </button>
          {page + 1} / {Math.ceil(rows.length / 9)}
          <button
            disabled={page * 9 + 9 >= rows.length}
            onClick={() => P(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
export function Planner({ solar }: { solar: boolean }) {
  const [v, V] = useState(
    solar
      ? ["2", "4", "75", "50", "300", "150000", "0"]
      : ["12", "100", "50", "80", "120"],
  );
  let output;
  try {
    const [a, b, c, d, e, f, g] = v.map((x, i) =>
      num(x, i === 2 || i === 3 ? 100 : 1e7, i === 6 ? 0 : 0.001),
    );
    if (solar) {
      const prod = (a * b * 30 * c) / 100,
        use = Math.min(e, (prod * d) / 100),
        save = (bill(e).energy - bill(e - use).energy) / 100 - g;
      output =
        prod.toFixed(2) +
        " kWh generated · " +
        use.toFixed(2) +
        " used · ৳" +
        save.toFixed(2) +
        " net monthly saving · " +
        (save > 0
          ? (f / save / 12).toFixed(1) + " years simple payback"
          : "no payback");
    } else {
      const wh = (a * b * c * d) / 10000;
      output =
        wh.toFixed(1) + " Wh delivered · " + (wh / e).toFixed(2) + " hours";
    }
  } catch {
    output = "Check all inputs. Percentages must be positive and at most 100.";
  }
  return (
    <section className="panel pad">
      <div className="fields">
        {(solar
          ? [
              "Array kW",
              "Peak sun hours/day",
              "Performance %",
              "Self-use %",
              "Home kWh/month",
              "Installed cost ৳",
              "Upkeep ৳/month",
            ]
          : [
              "Battery V",
              "Capacity Ah",
              "Usable %",
              "Efficiency %",
              "Total watts",
            ]
        ).map((l, i) => (
          <label key={l}>
            {l}
            <input
              value={v[i]}
              onChange={(e) =>
                V(v.map((x, j) => (i === j ? e.target.value : x)))
              }
            />
          </label>
        ))}
      </div>
      <h2 aria-live="polite">{output}</h2>
      <p>
        {solar
          ? "30 equal days. Residential energy only with lifeline enabled. Excludes financing, exports, degradation and replacement."
          : "Constant load illustration. Battery age, standby consumption and cutoff settings can shorten runtime."}
      </p>
    </section>
  );
}
