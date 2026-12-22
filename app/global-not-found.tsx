import Footer from "../Footer";
import "./style.css";
export default function Missing() {
  return (
    <html lang="en">
      <head>
        <title>Page not found | BD Bill Calculator</title>
      </head>
      <body id="top">
        <main className="wrap">
          <h1>404 · Page not found</h1>
          <p>
            Check the address or browse the{" "}
            <a href="/sitemap">site directory</a>.
          </p>
          <a href="/">Open BD Bill Calculator</a>
        </main>
        <Footer path="404" />
      </body>
    </html>
  );
}
