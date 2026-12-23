import { Tasks, ServicePage, GuideBlock } from "../../src/components/ServicePages";
import { toolGuides, energyGuide } from "../../src/lib/content";
import { Finder, Parity, Savings, Assistant, Worksheet, Cards, Reading, Planner } from "../../src/components/Lazy";
import keywords from "../../data/keywords.json";
import { BillGuide, BudgetGuide, toolIcons } from "../../src/components/BillGuide";
import CalendarText from "../../src/components/CalendarText";
import { currentYear } from "../../src/lib/calendar";
function datedTitle(path: string, title: string) {
  return path === "bn" || path === "bangladesh-electricity-rates-2026" ? (
    <CalendarText
      text={title}
      initial={currentYear(path === "bn")}
      bn={path === "bn"}
    />
  ) : (
    title
  );
}
import type { Metadata } from "next";
import {
  pages,
  posts,
  tools,
  origin,
  pub,
  email,
  cover,
  previous,
  tr,
  expansions,
  bnToolNames,
} from "../../src/lib/site";
import { tariff as t, bill, providers } from "../../src/lib/engine";
import Calculator from "../../src/components/Calculator";
type Props = { params: Promise<{ slug?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((p) => ({ slug: p ? p.split("/") : [] }));
}
export const viewport = { themeColor: "#134be0" };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = (await params).slug?.join("/") || "",
    [name, intro] = pages[path],
    description = path
      ? intro
      : "Free Bangladesh electricity bill calculator for BPDB, DESCO, DPDC and WZPDCL. Estimate your monthly bill from units, readings or appliances and check VAT.",
    phrases: Record<string, string[]> = keywords,
    title = path
      ? path === "about"
        ? "About BD Bill Calculator | Bangladesh Electricity Calculator"
        : path === "blog"
          ? "Energy Saving Tips & Guides | Bangladesh Electricity Bill Calculator Blog"
          : name + (name.length > 52 ? "" : " | BD Bill Calculator")
      : "Bangladesh Electricity Bill Calculator " +
        currentYear() +
        " | Free BD Bill Calculator - BPDB DESCO DPDC",
    url = origin + "/" + path,
    images = [
      origin +
        (path.startsWith("blog/") && !path.startsWith("blog/page/")
          ? cover(path)
          : path.startsWith("bn/blog/")
            ? cover(path.slice(3))
            : path
              ? "/share/" + path + ".jpg"
              : "/assets/images/bdbillcalculator.jpg"),
    ],
    enPath = path.startsWith("bn/") ? path.slice(3) : path,
    bnPair =
      !path || path === "bn"
        ? ["", "bn"]
        : enPath === "blog" ||
            enPath.startsWith("blog/") && !enPath.startsWith("blog/page/") ||
            bnToolNames[enPath]
          ? [enPath, "bn/" + enPath]
          : null;
  return {
    title,
    description,
    keywords: phrases[path]?.map((term) =>
      term.replace("{year}", currentYear()),
    ),
    authors: [{ name: "Sowrav Hasan", url: origin + "/author" }],
    alternates: {
      canonical: url,
      languages: bnPair
        ? {
            "en-BD": origin + "/" + bnPair[0],
            "bn-BD": origin + "/" + bnPair[1],
            "x-default": origin + "/" + bnPair[0],
          }
        : undefined,
    },
    openGraph: {
      title,
      description,
      url,
      images,
      type: (path.startsWith("blog/") && !path.startsWith("blog/page/")) || path.startsWith("bn/blog/") ? "article" : "website",
      locale: path === "bn" || path.startsWith("bn/") ? "bn_BD" : "en_BD",
    },
    twitter: { card: "summary_large_image", title, description, images },
    manifest: "/manifest.webmanifest",
    icons: { icon: "/favicon.svg", apple: "/180.png" },
    verification: { google: "VaitrFP6BK1LpbGgIGRHBr5YSIzDmip54v4dHzpSIww" },
    other: { "google-adsense-account": pub },
  };
}
const rates = "bangladesh-electricity-rates-2026";
const cash = (p: number) => "৳" + (p / 100).toFixed(2);
function Sources({ bn = false }) {
  return (
    <section className="evidence" id="evidence">
      <h2>{bn ? "দর ও তথ্যসূত্র" : "Rates and evidence"}</h2>
      <p>
        {bn
          ? "জুন ২০২৬ থেকে আবাসিক এলটি-এ। নথি যাচাই ২২ ডিসেম্বর ২০২৬; ওই যাচাইয়ে নতুন খুচরা আদেশ পাওয়া যায়নি, তাই পরের পরিবর্তন এখানে যাচাই করা নয়। সর্বশেষ বিলের সঙ্গে মিলিয়ে নিন।"
          : "Residential LT-A from June 2026. Documents checked 22 December 2026; no newer retail order was found in that check, so any later change is unverified here. Confirm subsequent changes and eligibility with your distributor."}
      </p>
      <div className="links">
        <a href={t.order}>
          {bn ? "৩ জুনের আদেশ" : "BERC retail order · 3 June (PDF)"}
        </a>
        <a href={t.correction}>
          {bn ? "৪ জুনের সংশোধন" : "BERC correction · 4 June (PDF)"}
        </a>
        <a href={t.prepaid}>
          {bn ? "প্রিপেইড তথ্য" : "BSS prepaid example · 15 October"}
        </a>
      </div>
    </section>
  );
}
function Rates({ bn = false }) {
  const local = (x: string) =>
    bn ? x.replace(/\d/g, (c) => "০১২৩৪৫৬৭৮৯"[+c]) : x;
  return (
    <section id="rates">
      <h2>{bn ? "বিদ্যুৎ ইউনিটের দাম" : "Residential electricity rates"}</h2>
      <p>
        {bn
          ? "যোগ্য গ্রাহকের মাসিক ব্যবহার ৫০ ইউনিট পর্যন্ত হলে লাইফলাইন দর প্রযোজ্য। ডিমান্ড আলাদা। অন্যথায় প্রথম ইউনিট থেকে সাধারণ ধাপ প্রযোজ্য।"
          : "Eligible households using up to 50 units pay the lifeline rate. Demand is calculated separately. Otherwise start at the regular first band and price only the excess in each higher band."}
      </p>
      <div className="twocol">
        <table>
          <thead>
            <tr>
              <th>{bn ? "মাসিক ইউনিট" : "Monthly units"}</th>
              <th>{bn ? "প্রতি ইউনিট" : "Price per kWh"}</th>
            </tr>
          </thead>
          <tbody>
            {[[50, t.life], ...t.steps].map(([end, p], i) => (
              <tr key={i}>
                <td>
                  {i
                    ? local(
                        (i === 1 ? "0" : t.steps[i - 2][0] + 1) +
                          (isFinite(end) ? " to " + end : "+"),
                      ).replace(" to ", bn ? " থেকে " : " to ")
                    : bn
                      ? "লাইফলাইন ০ থেকে ৫০"
                      : "Lifeline 0 to 50"}
                </td>
                <td>{local(cash(p))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div>
          <h3>{bn ? "১০০ ইউনিটের উদাহরণ" : "How much do 100 units cost?"}</h3>
          <p>
            {local(
              bill(100)
                .rows.map((r) => r.used + " × " + cash(r.price))
                .join(" + ") +
                " = " +
                cash(bill(100).energy),
            )}
          </p>
          <p>
            {bn
              ? "ডিমান্ড চার্জ প্রতি কিলোওয়াট ৪২ টাকা। মিটার ভাড়া যোগ করে ৫% ভ্যাট ধরা হয়েছে। প্রিপেইড মাসিক হিসাবে করের আগের টাকার ০.৫% রেয়াত। রিচার্জে ভ্যাট ও পাওনা বাদ দিয়ে অবশিষ্ট টাকায় রেয়াত ধরা হয়।"
              : "With 2 kW sanctioned load, zero rent and " +
                t.vat +
                "% VAT, add " +
                cash(t.demand * 200) +
                " demand and " +
                cash(bill(100, { load: 2, vat: t.vat }).tax) +
                " tax for " +
                cash(bill(100, { load: 2, vat: t.vat }).total) +
                "."}
          </p>
          <p>
            {bn
              ? "মিটার রিডিংয়ের পার্থক্যকে গুণক দিয়ে গুণ করুন। যন্ত্রের ওয়াট × সংখ্যা × দৈনিক ঘণ্টা × দিন × চালু থাকার ভগ্নাংশ ÷ ১০০০ = ইউনিট।"
              : "A 1,000 W heater for two hours daily over 30 days uses 60 units. On its own that costs " +
                cash(bill(60).energy) +
                " in residential energy or " +
                cash(bill(60, { flat: 8.5 }).energy) +
                " at a custom ৳8.50 rate."}
          </p>
        </div>
      </div>
    </section>
  );
}
function FAQ() {
  return (
    <section id="faq">
      <h2>Frequently asked questions</h2>
      {[
        [
          "Does the company change my estimate?",
          "Provider selection labels the calculation. All six use the same reference schedule here. Check your own tariff code, local exceptions and meter rent.",
        ],
        [
          "Why does a top-up buy fewer units later in the month?",
          "The next units can fall in a higher band. Enter consumption already recorded this month and tick paid charges only if the receipt confirms them.",
        ],
        [
          "What if my new reading is lower?",
          "Check the register and date. For replacement meters, add the old and new intervals separately and enter the combined units.",
        ],
        [
          "How can I test a saving?",
          "Compare two full months with the same settings. Reducing a 75 W fan by two hours a day removes 4.5 units over 30 days. Price both totals to see which band changes.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
function Tools() {
  return (
    <section id="appliance-guide">
      <h2>More electricity calculators</h2>
      <p>
        <a href="/services/rates">
          Business · irrigation, commercial and demand
        </a>{" "}
        · <a href="/services/saving">Appliances · AC, fans, pumps and more</a>
      </p>
      <div className="toolLinks">
        {Object.entries(tools).map(([k, [name, desc]], i) => {
          const Icon = toolIcons[i];
          return (
            <a key={k} href={"/" + k}>
              <Icon aria-hidden />
              <span>{name}</span><small>{desc}</small> →
            </a>
          );
        })}
      </div>
    </section>
  );
}
function Points({ values }: { values: number[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Monthly kWh</th>
          <th>Slab arithmetic (৳)</th>
          <th>Energy only</th>
        </tr>
      </thead>
      <tbody>
        {values.map((u) => (
          <tr key={u}>
            <td>{u}</td>
            <td>
              {bill(u)
                .rows.map((r) => r.used + " × " + (r.price / 100).toFixed(2))
                .join(" + ")}
            </td>
            <td>{cash(bill(u).energy)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
const links = [
  "https://bpdb.gov.bd/",
  "https://desco.gov.bd/",
  "https://dpdc.gov.bd/",
  "https://reb.gov.bd/",
  "https://wzpdcl.gov.bd/",
  "https://nesco.gov.bd/",
];
export default async function Page({ params }: Props) {
  const path = (await params).slug?.join("/") || "",
    bn = path === "bn" || path.startsWith("bn/"),
    home = !path || path === "bn",
    blogPage = path === "blog" ? 1 : path.startsWith("blog/page/") ? +path.slice(10) : 0,
    bnTool = path.startsWith("bn/") ? path.slice(3) : "",
    tool = tools[path] || (bnToolNames[bnTool] ? tools[bnTool] : undefined),
    idx = Object.keys(tools).indexOf(bnToolNames[bnTool] ? bnTool : path),
    post = posts.find(
      (p) => p.path === path || p.path === path.slice(3),
    ),
    bnPost = path.startsWith("bn/blog/") ? post : undefined,
    [title, intro] = pages[path],
    url = origin + "/" + path;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": post && (path.startsWith("blog/") || bnPost)
          ? "BlogPosting"
          : home || tool
            ? "WebApplication"
            : blogPage || path === "bn/blog"
              ? "CollectionPage"
              : "WebPage",
        name: title,
        url,
        description: intro,
        inLanguage: bn ? "bn" : "en",
        ...(post && (path.startsWith("blog/") || bnPost)
          ? {
              headline: title,
              image: origin + cover(post.path),
              datePublished: post.date || undefined,
              dateModified: post.date ? t.checked : undefined,
              author: {
                "@type": "Person",
                name: "Sowrav Hasan",
                url: origin + "/author",
              },
            }
          : {}),
        ...(home || tool
          ? {
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Web",
            }
          : {}),
      },
      ...(!path
        ? [
            {
              "@type": "WebSite",
              url: origin + "/",
              name: "BD Bill Calculator",
            },
          ]
        : [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                ["Home", ""],
                ...(post && path.startsWith("blog/") ? [["Blog", "blog"]] : bnPost ? [["ব্লগ", "bn/blog"]] : blogPage > 1 ? [["Blog", "blog"]] : []),
                [title, path],
              ].map(([name, p], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: origin + "/" + p,
              })),
            },
          ]),
    ],
  };
  const related = posts.find((p) => p.path === "blog/" + tool?.[2]);
  const toolKey = bnToolNames[bnTool] ? bnTool : path;
  const old = previous[path];
  return (
    <div className={!home && !tool && !blogPage && path !== "bn/blog" && path !== "calculators" ? "reading" : ""}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      {(home || (post && path.startsWith("blog/"))) && (
        <>
          <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
          <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
          <script
            dangerouslySetInnerHTML={{
              __html:
                "(function(){var load=function(){var s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
                pub +
                "';document.head.appendChild(s)};if('requestIdleCallback' in window){requestIdleCallback(load,{timeout:6000})}else{window.addEventListener('load',function(){setTimeout(load,3000)})}})()",
            }}
          />
        </>
      )}
      {!home && (
        <div className="crumb">
          <a href="/">Home</a> /{" "}
          {post && path.startsWith("blog/") && (
            <>
              <a href="/blog">Blog</a> /{" "}
            </>
          )}
          {bnPost && (
            <>
              <a href="/bn/blog">ব্লগ</a> /{" "}
            </>
          )}
          {blogPage > 1 && (
            <>
              <a href="/blog">Blog</a> /{" "}
            </>
          )}
          {datedTitle(path, title)}
        </div>
      )}
      {home && (
        <div className="homeMark">
          <span />
          {bn ? "বাংলাদেশ · আবাসিক এলটি-এ" : "BANGLADESH  /  RESIDENTIAL LT-A"}
          <a href="#evidence">{bn ? "জুন ২০২৬ এর দর" : "June 2026 tariff"} ↗</a>
        </div>
      )}
      <h1>{datedTitle(path, title)}</h1>
      <p className="lead">{intro}</p>
      {(path === "services" || path.startsWith("services/")) && (
        <ServicePage path={path} />
      )}
      {path === "blog" && <Tasks />}
      {path === "calculators" && <Tools />}
      {home && (
        <>
          <div className="jumpLinks">
            <a href="#bill-examples">
              {bn ? "ইউনিট অনুযায়ী বিল" : "Bill by units"}
            </a>
            <a href="#rates">{bn ? "দরের ধাপ" : "Slab rates"}</a>
            {!bn && (
              <>
                <a href="#bill-check">Why is my bill high?</a>
                <a href="#providers">Providers</a>
                <a href="#appliance-guide">All tools</a>
                <a href="#faq">FAQs</a>
              </>
            )}
          </div>
          <Calculator bn={bn} home />
          <Tasks bn={bn} />
          {!bn && (
            <>
              <Finder />
              <Parity />
            </>
          )}
          <Rates bn={bn} />
          {bn ? (
            <p>
              পল্লী বিদ্যুৎ বিল হিসাব করতে বিতরণ সংস্থায় BREB / Palli Bidyut বেছে
              নিন। বিলের অনুমোদিত লোড, মিটার ভাড়া ও ব্যবহৃত ইউনিট মিলিয়ে দেখুন।
            </p>
          ) : (
            <p>
              <a href={"/" + rates}>Electricity unit price in Bangladesh</a>{" "}
              depends on the tariff band. To find your average electricity bill
              per unit, divide the monthly total by the units consumed. To price
              one extra unit, compare two bills one unit apart.
            </p>
          )}
          <Sources bn={bn} />
          {!bn && (
            <>
              <BillGuide />
              <section id="providers">
                <h2>Find your electricity distributor</h2>
                <details>
                  <summary>How do I use the DPDC bill calculator?</summary>
                  <p>
                    Select DPDC as the distributor, then enter the units,
                    sanctioned load and meter rent from your statement. For a
                    prepaid top-up, switch to Recharge and mark monthly fees as
                    paid only if your receipt confirms they were deducted. The
                    DESCO, BPDB and WZPDCL bill estimates use the same
                    residential LT-A schedule. Verify the tariff code before
                    comparing bills.
                  </p>
                </details>
                <p>
                  Match the name on your statement and open the official site
                  for local customer service. Provider selection never accesses
                  your account.
                </p>
                <div className="links">
                  {providers.map((p, i) => (
                    <a href={links[i]} key={p}>
                      {p} ↗
                    </a>
                  ))}
                </div>
                <p>
                  <a href="https://prepaid.desco.org.bd/">
                    DESCO prepaid account
                  </a>{" "}
                  ·{" "}
                  <a href="https://customer.nesco.gov.bd/login">
                    NESCO customer portal
                  </a>{" "}
                  ·{" "}
                  <a href="https://newconnection.bpdb.gov.bd/">
                    BPDB connection applications
                  </a>
                </p>
              </section>
              <Tools />
              <Savings />
              <div className="line">
                <h2 id="energy-tips">From the Blog</h2>
                <a href="/blog">All guides →</a>
              </div>
              <Cards posts={[posts[10], posts[22], posts[14]]} />
              <FAQ />
            </>
          )}
        </>
      )}
      {(home || path === "faq") && <Assistant bn={bn} />}
      {tool && (
        <>
          {idx < 4 || idx === 6 ? (
            <Calculator mode={idx === 6 ? 5 : idx + 1} bn={bn} />
          ) : (
            <Planner solar={idx === 5} bn={bn} />
          )}{" "}
          {idx === 6 && !bn && <BudgetGuide />}
          {bn && related && (
            <section>
              <h2>{tr(related.q)}</h2>
              <p>{tr(related.answer)}</p>
              <a href={"/bn/" + related.path}>{tr(related.title)} →</a>
            </section>
          )}
          {!bn && related && (
            <section>
              <h2>{related.q}</h2>
              <p>{related.answer}</p>
              <a href={"/" + related.path}>{related.title} →</a>
            </section>
          )}
          {!bn && toolGuides[toolKey] && (
            <GuideBlock guide={toolGuides[toolKey]} />
          )}
          <Sources bn={bn} />
          {!bn && <Tools />}
          {bn && (
            <p>
              <a href="/bn/blog">বাংলায় সব সহায়িকা →</a> ·{" "}
              <a href={"/" + toolKey}>English guide</a>
            </p>
          )}
        </>
      )}
      {blogPage > 0 && (
        <>
          <span id="faq" />
          {blogPage === 1 && (
          <a className="feature" href={"/" + posts[10].path}>
            <img width="600" height="315" fetchPriority="high" src={cover(posts[10].path)} alt={posts[10].title + " (featured guide illustration)"} />
            <div>
              <small>FEATURED · RATES</small>
              <h2>{posts[10].title}</h2>
              <p>{posts[10].intro}</p>
            </div>
          </a>
          )}
          <h2>{blogPage === 1 ? "All articles" : "Articles, page " + blogPage + " of 5"}</h2>
          <Cards
            posts={posts.map(({ title, path, date, minutes, category }) => ({
              title,
              path,
              date,
              minutes,
              category,
            }))}
            search
            pageIndex={blogPage - 1}
            paginateLinks
          />
          {blogPage === 1 && (
          <section className="topicArchive">
            <h2>Browse the original Bangladesh electricity guides</h2>
            {[
              [
                "bill-reduction",
                "Electricity bill reduction",
                [
                  "electricity-bill-analysis-guide",
                  "reduce-electricity-bill-bangladesh-40-percent",
                  "business-energy-audit-bangladesh",
                ],
              ],
              [
                "green-energy",
                "Green energy and rooftop solar",
                ["solar-panel-guide-bangladesh-homes", "solar-net-import"],
              ],
              [
                "home-efficiency",
                "Home energy efficiency",
                [
                  "energy-efficient-appliances-bangladesh",
                  "kitchen-energy-efficiency-tips",
                  "smart-ac-usage-bangladesh-summer",
                  "smart-home-technology-bangladesh",
                  "seasonal-energy-management-bangladesh",
                ],
              ],
              [
                "load-shedding",
                "Load shedding and backup power",
                ["load-shedding-management-guide", "ips-backup"],
              ],
            ].map(([id, label, slugs]) => (
              <section key={String(id)} id={"category-" + id}>
                <h3>{label}</h3>
                <ul>
                  {posts
                    .filter((p) => slugs.includes(p.path.slice(5)))
                    .map((p) => (
                      <li key={p.path}>
                        <a href={"/" + p.path}>{p.title}</a>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </section>
          )}
          <a href={"/" + rates}>Residential tariff table →</a>
          <Tools />
        </>
      )}
            {path === "bn/blog" && (
        <>
          <h2>সব সহায়িকা</h2>
          <div className="cards">
            {posts.map((p) => (
              <a key={p.path} href={"/bn/" + p.path}>
                <img loading="lazy" width="600" height="315" src={"/art/" + p.path.replace("/", "-") + ".avif"} alt={tr(p.title)} />
                <div>
                  <small>{tr(p.category)} · {p.minutes} মিনিট</small>
                  <h3>{tr(p.title)}</h3>
                  <p>{tr(p.intro)}</p>
                </div>
              </a>
            ))}
          </div>
          <p><a href="/blog">English guides →</a></p>
        </>
      )}
      {bnPost && (
        <article>
          <p>Sowrav Hasan · {bnPost.minutes} মিনিট</p>
          <img className="hero" fetchPriority="high" src={cover(bnPost.path)} alt={tr(bnPost.title)} width="1200" height="630" />
          <h2>হিসাবের উদাহরণ</h2>
          <p>{tr(bnPost.body)}</p>
          {bnPost.note && bnPost.note.every((x) => tr(x) !== x) && (
            <>
              <h2>{tr(bnPost.note[0])}</h2>
              {bnPost.note.slice(1).map((para) => (
                <p key={para}>{tr(para)}</p>
              ))}
            </>
          )}
          <h2>আবাসিক খরচ যাচাই</h2>
          <p>জুন ২০২৬ এলটি-এ অনুযায়ী শুধু বিদ্যুৎ মূল্য, লাইফলাইনসহ। ডিমান্ড, ভাড়া ও ভ্যাট বাদ।</p>
          <Points values={[bnPost.a, bnPost.b]} />
          <h2>{tr(bnPost.q)}</h2>
          <p>{tr(bnPost.answer)}</p>
          <Sources bn />
          <div className="links">
            <a href={"/" + bnPost.path}>Full English guide</a>
            <a href="/bn/blog">বাংলায় সব সহায়িকা</a>
            <a href="/bn">বাংলা ক্যালকুলেটর</a>
          </div>
        </article>
      )}
      {post && path.startsWith("blog/") && (
        <article>
          <p>
            <a href="/author">Sowrav Hasan</a> ·{" "}
            {post.date ? "Published " + post.date + " · Updated" : "Prepared"}{" "}
            23 Dec 2026 · {post.minutes} min
          </p>
          <Reading />
          <img
            className="hero"
            fetchPriority="high"
            src={cover(path)}
            alt={
              post.category + " example comparing " + post.a + " and " + post.b
            }
            width="1200"
            height="630"
          />
          <div className="links articleIndex">
            <a href="#example">Worked example</a>
            <a href="#worksheet">Interactive worksheet</a>
            <a href="#check">Check your figures</a>
            <a href="#sources">References</a>
          </div>
          <h2 id="example">Worked example</h2>
          <p>{post.body}</p>
          {path.endsWith("solar-panel-guide-bangladesh-homes") && (
            <>
              <h3>Compare installation cost and return on investment</h3>
              <p>
                Ask each installer for a total that includes panels, inverter,
                mounting, wiring and installation. Separate recurring
                maintenance from that upfront price. For a simple first-year
                return, divide twelve months of net savings by the installed
                cost and multiply by 100. Use a full year of monthly production
                estimates when available.
              </p>
              <p>
                <a href="/solar-calculator">Estimate solar payback</a> using
                daytime use, then{" "}
                <a href="/blog/solar-net-import">
                  check net metering imports and exports
                </a>{" "}
                separately. Keep any unconfirmed export credits out of the
                purchase decision.
              </p>
            </>
          )}
          {path.endsWith("seasonal-energy-management-bangladesh") && (
            <p>
              For monsoon comparisons, record days when laundry moved indoors or
              a dryer ran. Compare those extra cycles with summer cooling hours
              and winter water heating. Price each month separately so the same
              tariff band is not applied to every change.
            </p>
          )}
          {old?.body.map(([h, p]) => (
            <div key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
          {post.note && (
            <>
              <h2>{post.note[0]}</h2>
              {post.note.slice(1).map((para) => (
                <p key={para}>{para}</p>
              ))}
            </>
          )}
          {(expansions[path.slice(5)] || []).map(([h, para]) => (
            <div key={h}>
              <h2>{h}</h2>
              <p>{para}</p>
            </div>
          ))}
          <div id="worksheet">
            <Worksheet slug={path.slice(5)} />
          </div>
          <h2 id="check">
            <span id="faq">{post.q}</span>
          </h2>
          <p>{post.answer}</p>
          {["Farms", "Shops", "Connections"].includes(post.category) ? (
            <p>
              <a
                href={
                  post.category === "Connections"
                    ? "/services/connections"
                    : "/services/rates"
                }
              >
                {post.category === "Connections"
                  ? "Open the application checklist and official documents"
                  : "Check commercial and irrigation rates"}
              </a>
            </p>
          ) : post.category === "Business" ? (
            <p>
              At closing {post.a} and opening {post.b}, multiply the difference
              by your contracted flat rate for an overnight energy estimate.{" "}
              <a href="/">Choose Custom flat</a>.
            </p>
          ) : (
            <>
              <h3>Residential cost check</h3>
              <p>
                Illustrative June LT-A totals with lifeline eligibility. Each
                row is a separate monthly reading. For a device, add the
                household baseline before comparing. Fees and VAT are excluded.
              </p>
              <Points
                values={
                  path.endsWith("hundred-unit-budget")
                    ? [100, 200, 300, 400, 500]
                    : [post.a, post.b]
                }
              />
            </>
          )}
          <div id="sources">
            {post.category === "Connections" && (
              <a href="https://customer.nesco.gov.bd/uploads/acts_and_policies/new-conn-documents-23-12-2025.pdf">
                Power Division checklist, page 3
              </a>
            )}
            {path.endsWith("pbs-first-bill") && (
              <a href="/services/finder">BREB society finder</a>
            )}
            <Sources />
            <a href="https://www.eia.gov/energyexplained/electricity/measuring-electricity.php">
              US EIA guide to measuring electricity
            </a>
            {post.category === "Solar" && (
              <p>
                <a href="https://nem.powerdivision.gov.bd/Content/manuals/NEM-Guideline-2025-Bangla.pdf">
                  Power Division net metering guideline (PDF)
                </a>
              </p>
            )}
          </div>
          <h2>Related reading</h2>
          <a href="/services">
            Billing, connections and complaint checklists →
          </a>
          <div className="links">
            {[...posts]
              .filter((p) => p !== post)
              .sort(
                (a, b) =>
                  Number(b.category === post.category) -
                  Number(a.category === post.category),
              )
              .slice(0, 3)
              .map((p) => (
                <a key={p.path} href={"/" + p.path}>
                  {p.title}
                </a>
              ))}
            {Object.entries(tools)
              .filter(
                ([k]) =>
                  k ===
                    (
                      {
                        Prepaid: "prepaid-calculator",
                        Solar: "solar-calculator",
                        Backup: "ips-calculator",
                        Bills: "bill-comparison",
                        Rates: "electricity-bill-to-units",
                        Meters: "meter-reading-calculator",
                      } as Record<string, string>
                    )[post.category] || k === "appliance-calculator",
              )
              .map(([key, [name]]) => (
                <a href={"/" + key} key={key}>
                  {name}
                </a>
              ))}
            <a href="#top">Back to top ↑</a>
          </div>
        </article>
      )}
      {!post &&
        path !== "privacy" &&
        old?.body
          
          .map(([h, p]) => (
            <div key={h}>
              <h2>{h}</h2>
              <p>{p}</p>
            </div>
          ))}
      {path === "energy-tips" && (
        <>
          {energyGuide.map(([h, para]) => (
            <div key={h}>
              <h2>{h}</h2>
              <p>{para}</p>
            </div>
          ))}
          <h2>What a ten unit saving is worth</h2>
          <Points values={[50, 60, 100, 200, 300]} />
          <div className="links">
            <a href="/appliance-calculator">Rank appliances by monthly units</a>
            <a href="/bill-comparison">Compare two full months</a>
            <a href="/services/saving">Cut your bill checklist</a>
            <a href="/blog">Appliance guides on the blog</a>
          </div>
        </>
      )}
      {path === rates && (
        <>
          <Rates />
          <Points values={[50, 51, 75, 100, 200, 300, 400, 500, 600, 700]} />
        </>
      )}
      {["methodology", "tariff-history", "tariff-sources", rates].includes(
        path,
      ) && (
        <>
          <a href="/services/rates">
            Search all retail classes and order history →
          </a>
          <h2>Which charges apply?</h2>
          <p>
            The model rounds each band to paisa. Multiply sanctioned kW by ৳
            {t.demand} unless exempt. Meter rent defaults to ৳0; the ৳40 and
            ৳250 presets are opt-in examples only, so enter the rent printed on
            your statement. As an editable example for monthly estimates we
            apply {t.vat}% VAT and any {t.rebate}% prepaid rebate independently
            to energy plus demand and rent. VAT and rent are examples, not
            verified for every distributor or meter. Add signed adjustments
            afterward. Tariff basis: residential LT-A from June 2026, documents
            checked 22 December 2026; no newer retail order was found in that
            check, so any later change is unverified here.
          </p>
          <p>
            Recharge uses an inclusive tax calculation, amount × VAT ÷ (100 +
            VAT). Subtract unsettled charges and debts, credit the rebate on the
            remainder and find the largest additional consumption covered by
            that balance. Crossing 50 can reprice earlier units. Meter firmware,
            tax bases and retroactive fees may differ.
          </p>
          <Sources />
          <a href={"/" + rates}>Check the rates</a>
        </>
      )}
      {path === "privacy" && (<><p>Last updated: 23 December 2026. For EEA and UK visitors, Google AdSense consent is handled through Google Funding Choices, a Google-certified consent management platform, where it is presented.</p>
        <>
          <h2>Services and choices</h2>
          <p>
            Netlify handles network identifiers and request logs for hosting.
            Your theme stays on this device. Clear stored data in the footer.
            Copies you download or share stay outside that control. Email
            providers process messages for replies.
          </p>
          <p>
            This site loads the Google AdSense script (publisher
            ca-pub-1255729468967104) on the home page and article pages so
            Google can review the site and, if approved, serve and measure
            ads. Google and its partners may use cookies, web beacons, IP
            addresses and device identifiers to deliver, personalize or
            measure ads based on visits to this and other sites, subject to
            consent choices and applicable rules. Where consent is required,
            Google&apos;s consent tools and your choices there control
            personalized advertising; declining consent does not block the
            calculators. You can review, change or opt out of ad
            personalization in{" "}
            <a href="https://adssettings.google.com">
              Google Ads Settings
            </a>
            , read{" "}
            <a href="https://policies.google.com/technologies/partner-sites">
              how Google uses information from sites that use its services
            </a>
            , or block and delete cookies in your browser settings.{" "}
            <a href="https://policies.google.com/technologies/ads">
              Google advertising practices
            </a>{" "}
            · <a href="/ads.txt">ads.txt</a>
          </p>
          <h2>Consent for EEA and UK visitors</h2>
          <p>
            The Google-certified consent message is configured in the
            AdSense account, not by a generic banner on this site. Site
            owner verification: in AdSense open Privacy and messaging, then
            European regulations, confirm a GDPR message is published for
            this site with Google Funding Choices as the consent management
            platform, and preview it with an EEA or UK location. The
            AdSense script already loaded on the home and article pages
            presents that message where required, and the site content
            security policy allows fundingchoicesmessages.google.com for
            it. Until that dashboard check is done, consent presentation
            for EEA and UK traffic is unverified.
          </p>
        </></>
      )}
      {path === "disclaimer" && (
        <>
          <h2>What the estimate covers</h2>
          <p>
            Estimates use the residential LT-A schedule from June 2026 and
            the inputs you enter. Demand charge, meter rent, VAT, rebates
            and adjustments are shown as separate lines so you can compare
            each line with your printed bill or recharge receipt.
          </p>
          <h2>What can differ on a real bill</h2>
          <p>
            Minimum charges, special connections, time-of-use pricing,
            export settlement, arrears, credits and provider rounding can
            change the payable amount. Your distributor determines the
            amount due, and a difference on one line is best checked with
            the office named on your statement.
          </p>
        </>
      )}
      {path === "author" && (
        <>
          <h2>Background</h2>
          <p>
            Sowrav Hasan is an AI automation and web developer in Bangladesh
            and a BSc Computer Science and Engineering student at the
            Canadian University of Bangladesh. He built BD Bill Calculator as
            an independent tool so households can reproduce the arithmetic
            behind a bill, units, slabs, demand, rent and VAT, instead of
            trusting a single total. He also created{" "}
            <a href="https://pixira.pages.dev/">Pixira</a>, a browser-based
            image and document tool, and publishes other work at{" "}
            <a href="https://sowravhasan.pages.dev/">
              sowravhasan.pages.dev
            </a>{" "}
            and on{" "}
            <a href="https://github.com/sowravhasan">GitHub (@sowravhasan)</a>
            .
          </p>
          <h2>How the rates are verified</h2>
          <p>
            Tariff rows come from dated retail orders, not from other
            calculators. The current basis is the residential LT-A schedule
            from June 2026 with its correction, documents checked 22
            December 2026; no newer retail order was found in that check, so
            any later change is labelled unverified here until a dated order
            is reviewed. Worked examples show their assumptions, VAT and
            meter rent are editable examples rather than verified charges
            for every distributor, and calculation fixtures are tested
            automatically before each release. Meter codes and exact
            service-area boundaries remain unverified and are labelled as
            such. This site cannot set tariffs, change an account or take
            payment, your distributor&apos;s bill and current orders
            determine what you owe.
          </p>
        </>
      )}
      {["about", "author", "editorial-policy", "corrections", "methodology", "tariff-sources", "tariff-history", "contact"].includes(path) && (
        <p>Last updated: 23 December 2026.</p>
      )}
      {path === "author" && (
        <p aria-label="Author initials avatar">
          <span className="avatarInitials" aria-hidden="true">SH</span> Sowrav
          Hasan, web developer. No stock or AI generated face is used on this
          page.
        </p>
      )}
      {path === "contact" && (
        <section>
          <h2>Send a message</h2>
          <p>
            Use this form for a calculation difference or a suggestion. Do not
            send account numbers, meter IDs, tokens or payment codes. For
            outages and payments, contact the distributor on your statement.
            Email fallback: <a href={"mailto:" + email}>{email}</a>
          </p>
          <form name="contact" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" action="/contact">
            <input type="hidden" name="form-name" value="contact" />
            <p hidden>
              <label>Do not fill this in: <input name="bot-field" /></label>
            </p>
            <div className="fields">
              <label>Your name<input name="name" required autoComplete="name" /></label>
              <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
              <label>Topic
                <select name="topic" required>
                  <option value="calculation">Calculation difference</option>
                  <option value="tariff">Tariff source</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
            <label>Message<textarea name="message" required rows={6} /></label>
            <button type="submit">Send message</button>
          </form>
          <p>
            After sending, Netlify shows its confirmation page. Site owner:
            enable email notifications in Netlify under Forms, then Form
            notifications, for the contact form.
          </p>
        </section>
      )}
      {[
        "editorial-policy",
        "corrections",
        "about",
        "author",
        "contact",
        "privacy",
      ].includes(path) && (
        <>
          <h2>Questions and corrections</h2>
          <p>
            We check reported discrepancies against dated orders and
            reproducible examples. A confirmed tariff change belongs in the{" "}
            <a href="/tariff-history">update history</a> and calculation tests.
            Send only anonymous figures.
          </p>
          <a href={"mailto:" + email}>{email}</a>
        </>
      )}
      {path === "faq" && <FAQ />}
      {path === "sitemap" && (
        <>
          {(
            [
              ["Calculators", ["", "bn", "calculators", ...Object.keys(tools), ...Object.keys(bnToolNames).map((k) => "bn/" + k)]],
              ["Services", Object.keys(pages).filter((k) => k.startsWith("services"))],
              ["Guides and blog", ["blog", "blog/page/2", "blog/page/3", "blog/page/4", "blog/page/5", "bn/blog", "energy-tips", "bangladesh-electricity-rates-2026", "faq", ...posts.map((x) => x.path), ...posts.map((x) => "bn/" + x.path)]],
              ["Company", ["about", "author", "contact", "editorial-policy", "corrections", "methodology", "tariff-sources", "tariff-history"]],
              ["Legal", ["privacy", "terms", "disclaimer", "sitemap"]],
            ] as [string, string[]][]
          ).map(([group, keys]) => (
            <section key={group}>
              <h2>{group}</h2>
              <ul>
                {keys.map((k) => (
                  <li key={k}>
                    <a href={"/" + k}>{datedTitle(k, pages[k][0])}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
      {!home && !post && (
        <p>
          <a href="/">Open the electricity bill calculator →</a>
        </p>
      )}
    </div>
  );
}
