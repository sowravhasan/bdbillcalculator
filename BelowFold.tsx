"use client";
// Below-the-fold client widgets split out of Controls.tsx (v10) so Header
// pages do not ship Cards/Reading/Planner in the initial chunk.
import { useState, useEffect } from "react";
import { num, bill } from "./engine";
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
