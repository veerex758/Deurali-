import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-main">
        <div className="footer-brand-block">
          <Link className="brand brand-light" href="/">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span className="brand-copy"><strong>DAZABETH</strong><small>H O T E L S</small></span>
          </Link>
          <p>A place to pause, reconnect and make room for the moments that matter.</p>
        </div>
        <div className="footer-col">
          <span className="footer-label">Explore</span>
          <Link href="/rooms">The stay</Link>
          <Link href="/#dining">Dining</Link>
          <Link href="/events">Events & conferences</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-col">
          <span className="footer-label">Find us</span>
          <span>Okeola, Iya, Kabba</span>
          <span>Kogi State, Nigeria</span>
          <a href="tel:+2349090001001">+234 909 000 1001</a>
          <Link href="/enquire">Send an enquiry ↗</Link>
        </div>
      </div>
      <div className="site-container footer-bottom">
        <span>© {new Date().getFullYear()} Dazabeth Hotels. All rights reserved.</span>
        <span>Thoughtful hospitality in Kabba.</span>
        <Link href="/login">Staff access</Link>
      </div>
    </footer>
  );
}