import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found-section">
      <div className="not-found-orbit" aria-hidden="true"><span>404</span><i /></div>
      <div className="container not-found-content">
        <span className="eyebrow"><i /> THAT ROUTE ISN’T ON OUR MAP</span>
        <h1>Looks like this<br /><em>journey took a turn.</em></h1>
        <p>We can’t find the page you were looking for. Let’s get you back to a useful starting point.</p>
        <div className="not-found-actions">
          <Link href="/" className="button button-dark">Back to homepage <span>↗</span></Link>
          <Link href="/contact" className="text-link">Speak with Deurali <span>→</span></Link>
        </div>
        <div className="not-found-route"><span>HOME</span><i /><span>YOUR NEXT STEP</span></div>
      </div>
    </section>
  );
}
