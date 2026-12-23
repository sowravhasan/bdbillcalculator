import {
  ArrowUp,
  ArrowUpRight,
  ShieldCheck,
  Calculator,
  BookOpen,
  Info,
} from "lucide-react";
import { Clear } from "./Controls";
import { currentYear } from "../lib/calendar";
import CalendarText from "./CalendarText";
const columns = [
  {
    icon: Calculator,
    title: ["Calculators", "ক্যালকুলেটর"],
    links: [
      ["calculators", "All calculators", "সব ক্যালকুলেটর"],
      ["electricity-bill-to-units", "Taka to units", "টাকা থেকে ইউনিট"],
      ["meter-reading-calculator", "Meter reading", "মিটার রিডিং"],
      ["appliance-calculator", "Appliance costs", "যন্ত্রের খরচ"],
      ["prepaid-calculator", "Prepaid recharge", "প্রিপেইড রিচার্জ"],
      ["bill-comparison", "Compare bills", "বিল তুলনা"],
      ["ips-calculator", "IPS backup", "আইপিএস ব্যাকআপ"],
      ["solar-calculator", "Solar payback", "সৌরবিদ্যুৎ"],
    ],
  },
  {
    icon: BookOpen,
    title: ["Electricity guides", "বিদ্যুৎ সহায়িকা"],
    links: [
      ["bangladesh-electricity-rates-2026", "Electricity rates", "ইউনিটের দাম"],
      ["methodology", "How we calculate", "হিসাবের নিয়ম"],
      ["tariff-sources", "Tariff sources", "দরের উৎস"],
      ["tariff-history", "Rate history", "দরের ইতিহাস"],
      ["energy-tips", "Energy tips", "সাশ্রয়ের উপায়"],
      ["blog", "Blog", "ব্লগ"],
    ],
  },
  {
    icon: Info,
    title: ["About & support", "পরিচিতি ও সহায়তা"],
    links: [
      ["about", "About us", "আমাদের সম্পর্কে"],
      ["author", "Author profile", "লেখক পরিচিতি"],
      ["contact", "Contact", "যোগাযোগ"],
      ["faq", "FAQs", "সাধারণ প্রশ্ন"],
      ["editorial-policy", "Editorial policy", "সম্পাদনা নীতি"],
      ["corrections", "Report an error", "ভুল জানান"],
    ],
  },
];
export default function Footer({ path = "" }: { path?: string }) {
  const bn = (path === "bn" || path.startsWith("bn/")),
    i = bn ? 1 : 0,
    year = currentYear(bn);
  return (
    <footer className="siteFoot">
      <div className="wrap">
        <div className="helpStrip">
          <a href="/services/hotlines">
            {bn ? "বিদ্যুৎ নেই বা বিলে সমস্যা?" : "Power cut or billing problem?"}{" "}
            →
          </a>
          <a href="/services/assistant">
            {bn ? "প্রশ্ন করুন" : "Ask the guide"} →
          </a>
        </div>
        <div className="footGrid">
          <div className="footIntro">
            <a className="brand" href={bn ? "/bn" : "/"}>
              <img alt="" width="42" height="42" src="/symbol.svg" />
              BD Bill Calculator
            </a>
            <p>
              {bn
                ? "বাংলাদেশের বাসাবাড়ির বিদ্যুৎ খরচের স্বাধীন হিসাব। পরিশোধের আগে বিতরণ সংস্থার বিল মিলিয়ে নিন।"
                : "Independent electricity estimates for homes in Bangladesh. Check your distributor’s bill before paying."}
            </p>
            <div className="private">
              <ShieldCheck aria-hidden />
              {bn
                ? "হিসাব আপনার ব্রাউজারেই হয়"
                : "Calculations stay in your browser"}
            </div>
            <Clear bn={bn} />
            {bn && (
              <p>
                ক্যালকুলেটর ও ব্লগের লিংক বাংলায় যাবে; বাকি পেজ ইংরেজিতে, সেখানে উপরের বাংলা বোতাম চাপলে পুরো পেজ বাংলায় দেখা যাবে। <a href="/">English home</a>
              </p>
            )}
          </div>
          {columns.map(({ icon: Icon, title, links }) => (
            <div key={title[0]}>
              <h3>
                <Icon aria-hidden />
                {title[i]}
              </h3>
              <ul>
                {links.map(([slug, en, local]) => (
                  <li key={slug}>
                    <a
                      id={
                        slug === "faq" &&
                        path &&
                        path !== "faq" &&
                        !path.startsWith("blog/")
                          ? "faq"
                          : undefined
                      }
                      href={
                        bn &&
                        (slug === "blog" ||
                          slug.endsWith("calculator") ||
                          slug === "bill-comparison" ||
                          slug === "electricity-bill-to-units")
                          ? "/bn/" + slug
                          : "/" + slug
                      }
                    >
                      {bn ? local : en}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footLegal">
          <div>
            {[
              ["privacy", "Privacy", "গোপনীয়তা"],
              ["terms", "Terms", "শর্তাবলি"],
              ["disclaimer", "Disclaimer", "দায়সীমা"],
              ["sitemap", "Sitemap", "সাইটম্যাপ"],
              ["feed.xml", "RSS", "আরএসএস"],
            ].map(([slug, en, local]) => (
              <a key={slug} href={"/" + slug}>
                {bn ? local : en}
              </a>
            ))}
          </div>
          <a href="#top">
            {bn ? "উপরে যান" : "Back to top"} <ArrowUp aria-hidden />
          </a>
        </div>
        <div className="footBase">
          <span>
            ©{" "}
            <CalendarText
              text={year}
              initial={year}
              bn={bn}
              updateHead={
                bn || !path || path === "bangladesh-electricity-rates-2026"
              }
            />{" "}
            BD Bill Calculator
          </span>
          <span>
            {bn ? "ডিজাইন ও নির্মাণ করেছেন" : "Designed and developed by"}{" "}
            <a
              href="https://sowravhasan.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sowrav Hasan <ArrowUpRight aria-hidden />
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
