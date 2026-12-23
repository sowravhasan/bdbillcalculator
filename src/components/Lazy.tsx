"use client";
// Client wrapper so next/dynamic actually code-splits Desk/Worksheet chunks
// (dynamic import from a Server Component does not split in Next 16).
// ssr:true keeps the full HTML for SEO/no-JS; placeholders reserve height
// while the chunk loads to avoid layout shift. Calculator stays static.
import dynamic from "next/dynamic";
const ph = (minHeight: number) => {
  const Placeholder = () => (
    <div aria-hidden="true" className="lazyPlaceholder" style={{ minHeight }} />
  );
  return Placeholder;
};
export const Assistant = dynamic(
  () => import("./Desk").then((m) => m.Assistant),
  { ssr: true, loading: ph(420) },
);
export const Finder = dynamic(() => import("./Desk").then((m) => m.Finder), {
  ssr: true,
  loading: ph(560),
});
export const Parity = dynamic(() => import("./Desk").then((m) => m.Parity), {
  ssr: true,
  loading: ph(520),
});
export const Savings = dynamic(() => import("./Desk").then((m) => m.Savings), {
  ssr: true,
  loading: ph(460),
});
export const Explorer = dynamic(
  () => import("./Desk").then((m) => m.Explorer),
  { ssr: true, loading: ph(760) },
);
export const Hotlines = dynamic(
  () => import("./Desk").then((m) => m.Hotlines),
  { ssr: true, loading: ph(760) },
);
export const Paperwork = dynamic(
  () => import("./Desk").then((m) => m.Paperwork),
  { ssr: true, loading: ph(560) },
);
export const Dispute = dynamic(() => import("./Desk").then((m) => m.Dispute), {
  ssr: true,
  loading: ph(640),
});
export const Cite = dynamic(() => import("./Desk").then((m) => m.Cite), {
  ssr: true,
  loading: ph(48),
});
export const Worksheet = dynamic(() => import("./Worksheet"), {
  ssr: true,
  loading: ph(380),
});

export const Cards = dynamic(
  () => import("./BelowFold").then((m) => m.Cards),
  { ssr: true, loading: ph(420) },
);
export const Reading = dynamic(
  () => import("./BelowFold").then((m) => m.Reading),
  { ssr: true, loading: ph(48) },
);
export const Planner = dynamic(
  () => import("./BelowFold").then((m) => m.Planner),
  { ssr: true, loading: ph(380) },
);
