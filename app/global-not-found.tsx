import Footer from "../src/components/Footer";
import "./style.css";
export default function Missing() {
  return (
    <html lang="en">
      <head>
        <title>Page not found | BD Bill Calculator</title>
      </head>
      <body id="top">
        <header>
          <nav className="wrap bar" aria-label="Main">
            <a href="/" className="brand">BD Bill Calculator</a>
            <a href="/calculators">Calculators</a>
            <a href="/bangladesh-electricity-rates-2026">Rates</a>
            <a href="/services">Services</a>
            <a href="/blog">Blog</a>
            <a href="/bn">বাংলা</a>
            <a href="/contact">Contact</a>
          </nav>
        </header>
        <main className="wrap">
          <h1>404 · Page not found</h1>
          <p>
            The page may have moved. Search the guides or open a popular
            calculator below. Check the address or browse the{" "}
            <a href="/sitemap">site directory</a>.
          </p>
          <form action="/blog" method="GET" role="search">
            <label>
              Search electricity guides
              <input type="search" name="q" placeholder="prepaid, AC, meter reading" />
            </label>
            <button type="submit">Search</button>
          </form>
          <h2>Popular tools</h2>
          <ul>
            <li><a href="/">Electricity bill calculator</a></li>
            <li><a href="/electricity-bill-to-units">Taka to units</a></li>
            <li><a href="/prepaid-calculator">Prepaid recharge calculator</a></li>
            <li><a href="/appliance-calculator">Appliance cost calculator</a></li>
            <li><a href="/meter-reading-calculator">Meter reading calculator</a></li>
          </ul>
          <a href="/">Open BD Bill Calculator</a>
        </main>
        <Footer path="404" />
      </body>
    </html>
  );
}
