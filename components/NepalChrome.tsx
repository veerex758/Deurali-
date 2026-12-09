import Link from "next/link";
import NepalAssistant from "@/components/NepalAssistant";

const links = [
  ["/nepal", "Home"],
  ["/nepal/destinations", "Destinations"],
  ["/nepal/trekking", "Trekking"],
  ["/nepal/adventure", "Adventure"],
  ["/nepal/wildlife", "Wildlife"],
  ["/nepal/culture", "Culture"],
  ["/nepal/holidays", "Holidays"],
  ["/nepal/stays", "Hotels & stays"],
  ["/nepal/about", "About"],
  ["/nepal/contact", "Contact"],
] as const;

export default function NepalChrome() {
  return (
    <>
      <div className="np-topline">
        <div className="np-wrap np-topline-inner">
          <span>DEURALI TRAVEL &amp; TOURS · NEPAL</span>
          <a href="mailto:info@deuralitravel.com.np">info@deuralitravel.com.np</a>
        </div>
      </div>
      <header className="np-header">
        <div className="np-wrap np-header-inner">
          <Link className="np-brand" href="/nepal" aria-label="Deurali Travel & Tours Nepal home">
            <span className="np-brand-mark">D</span>
            <span><b>DEURALI</b><small>TRAVEL &amp; TOURS · NEPAL</small></span>
          </Link>
          <details className="np-menu">
            <summary aria-label="Open navigation">MENU <span>＋</span></summary>
            <nav aria-label="Nepal website navigation">
              {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              <Link className="np-menu-cta" href="/nepal/plan-your-trip">Plan your trip ↗</Link>
            </nav>
          </details>
          <nav className="np-desktop-nav" aria-label="Main navigation">
            <Link href="/nepal/destinations">Destinations</Link>
            <Link href="/nepal/trekking">Trekking</Link>
            <Link href="/nepal/holidays">Holidays</Link>
            <Link href="/nepal/about">Our story</Link>
          </nav>
          <Link className="np-header-cta" href="/nepal/plan-your-trip">Plan your trip <span>↗</span></Link>
        </div>
      </header>
      <NepalAssistant />
    </>
  );
}