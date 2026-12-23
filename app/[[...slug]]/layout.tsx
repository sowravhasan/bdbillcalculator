import "../style.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/noto-sans-bengali/bengali-400.css";
import { Header } from "../../src/components/Controls";
import Footer from "../../src/components/Footer";
import { tools, pages } from "../../src/lib/site";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug?: string[] }>;
}) {
  const path = (await params).slug?.join("/") || "",
    bn = (path === "bn" || path.startsWith("bn/"));
  return (
    <html lang={bn ? "bn" : "en"} suppressHydrationWarning>
      <body id="top">
        <a className="skip" href="#main">
          {bn ? "মূল অংশ" : "Skip to content"}
        </a>
        <Header
          path={path}
          tools={Object.keys(tools).map((k) => [k, tools[k][0]])}
        />
        <main id="main" className="wrap">
          {children}
        </main>
        <Footer path={path} />
      </body>
    </html>
  );
}
