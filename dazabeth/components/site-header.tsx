import Link from "next/link";

const nav = [
  { label: "The stay", href: "/rooms" },
  { label: "Dining", href: "/#dining" },
  { label: "Events", href: "/events" },
  { label: "Our location", href: "/contact" }
];

export default function SiteHeader() {
  return (
    <>
      <div className="utility-bar">
        <div className="site-container utility-inner">
          <span>Kabba <i /> Kogi State, Nigeria</span>
          <a href="tel:+2349090001001">Reservations & enquiries <b>+234 909 000 1001</b></a>
        </div>
      </div>
      <header className="site-header">
        <div className="site-container header-inner">
          <Link className="brand" href="/" aria-label="Dazabeth Hotels home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span className="brand-copy">
              <strong>DAZABETH</strong>
              <small>H O T E L S</small>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
          </nav>
          <Link className="header-cta" href="/enquire">Make an enquiry <span>↗</span></Link>
          <details className="mobile-menu">
            <summary aria-label="Open navigation"><span /><span /></summary>
            <nav aria-label="Mobile navigation">
              {nav.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
              <Link href="/enquire">Make an enquiry ↗</Link>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}