"use client";
import { useState, useEffect, useRef } from "react";
import { Menu, Moon, Sun, X, ChevronDown } from "lucide-react";
import { num, bill } from "../lib/engine";
import { enableBangla, disableBangla } from "../lib/bn-mode";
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
  const bn = (path === "bn" || path.startsWith("bn/")),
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
                      <a key={u} href={(bn ? "/bn/" : "/") + u}>
                        {bn
                          ? [
                              "রিডিং",
                              "যন্ত্র",
                              "রিচার্জ",
                              "তুলনা",
                              "আইপিএস",
                              "সৌরবিদ্যুৎ",
                              "টাকা থেকে ইউনিট",
                            ][j]
                          : name}
                      </a>
                    ))}
                  </div>
                </details>
              )}
              <a
                aria-current={url === "/" + path ? "page" : undefined}
                href={bn && !i ? "/bn" : bn && url === "/blog" ? "/bn/blog" : url}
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
              href={path === "bn" ? "/" : "/" + path.slice(3)}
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
