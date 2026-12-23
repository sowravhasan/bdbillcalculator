"use client";
import { useEffect, useState } from "react";
import { currentYear } from "../lib/calendar";
export default function CalendarText({
  text,
  initial,
  bn = false,
  updateHead = false,
}: {
  text: string;
  initial: string;
  bn?: boolean;
  updateHead?: boolean;
}) {
  const [year, setYear] = useState(initial);
  useEffect(() => {
    function update() {
      const next = currentYear(bn);
      setYear(next);
      if (updateHead) {
        const re = bn ? /[০-৯]{4}/g : /\b20\d{2}\b/g;
        document.title = document.title.replace(re, next);
        document
          .querySelectorAll<HTMLMetaElement>(
            'meta[property="og:title"],meta[name="twitter:title"]',
          )
          .forEach((el) => {
            el.content = el.content.replace(re, next);
          });
      }
    }
    update();
    const timer = setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [bn, updateHead]);
  return <>{text.replace(initial, year)}</>;
}
