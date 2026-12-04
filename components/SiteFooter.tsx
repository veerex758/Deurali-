import Link from "next/link";
import { business } from "@/lib/content";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand-lockup footer-lockup" aria-label="Deurali Travel home">
              <span className="brand-symbol">
                <svg viewBox="0 0 104 104" aria-hidden="true">
                  <path d="M62 5h23v52c0 26-17 43-42 43C19 100 1 82 1 59c0-25 18-43 43-43 6 0 12 1 18 4V5Z" fill="currentColor" />
                  <path d="M62 43c-5-6-11-9-18-9-15 0-25 10-25 25s10 25 24 25 19-10 19-25V43Z" fill="var(--forest)" />
                </svg>
              </span>
              <span className="brand-type">
                <span className="brand-name">Deurali <b>Travel</b></span>
                <span className="brand-tagline">wherever you fly<span>…</span></span>
              </span>
            </Link>
            <p>Personal travel support, with a specialist focus on journeys to Nepal and beyond.</p>
          </div>
          <div className="footer-column">
            <span className="footer-label">Explore</span>
            <Link href="/flights">Flight enquiries</Link>
            <Link href="/nepal-holidays">Nepal travel</Link>
            <Link href="/other-holidays">Other holidays</Link>
            <Link href="/about-us">About Deurali</Link>
            <Link href="/faqs">Frequently asked questions</Link>
          </div>
          <div className="footer-column">
            <span className="footer-label">Visit or call</span>
            <a href="tel:+442089527061">{business.phone}</a>
            {business.address.map((line) => <span key={line}>{line}</span>)}
          </div>
          <div className="footer-note">
            <span className="footer-kicker">Wherever you fly…</span>
            <h3>Let’s start with where you want to go.</h3>
            <Link className="footer-link" href="/contact">Talk to our team <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} Deurali Travel · Private concept preview</span>
          <span>Enquiries are not bookings. Fares and availability require confirmation.</span>
        </div>
      </div>
    </footer>
  );
}
