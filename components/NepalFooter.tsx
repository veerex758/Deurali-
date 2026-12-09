import Link from "next/link";

export default function NepalFooter() {
  return (
    <footer className="np-footer">
      <div className="np-wrap np-footer-grid">
        <div>
          <Link className="np-brand np-footer-brand" href="/nepal"><span className="np-brand-mark">D</span><span><b>DEURALI</b><small>TRAVEL &amp; TOURS · NEPAL</small></span></Link>
          <p>Discover Nepal through mountain journeys, culture, nature and travel experiences.</p>
        </div>
        <div><b>EXPLORE</b><Link href="/nepal/destinations">Destinations</Link><Link href="/nepal/trekking">Trekking &amp; adventure</Link><Link href="/nepal/holidays">Holiday enquiries</Link></div>
        <div><b>CONTACT LISTINGS</b><a href="mailto:info@deuralitravel.com.np">info@deuralitravel.com.np</a><a href="mailto:deuralitt@gmail.com">deuralitt@gmail.com</a><a href="tel:+97715353308">Kathmandu: +977 1-5353308</a><a href="tel:+97761573365">Pokhara: +977 61-573365</a></div>
        <div><b>START PLANNING</b><p>Share your interests and preferred travel window. The team can confirm current services and arrangements.</p><Link className="np-footer-link" href="/nepal/plan-your-trip">Make an enquiry ↗</Link><Link href="/nepal/privacy">Preview privacy notice</Link></div>
      </div>
      <div className="np-footer-bottom"><div className="np-wrap">© {new Date().getFullYear()} Deurali Travel &amp; Tours · Private concept preview</div></div>
      <p className="np-footer-note np-wrap">Contact details and service categories are reproduced from public directory listings and must be reconfirmed by the company. No package or booking is confirmed here.</p>
    </footer>
  );
}