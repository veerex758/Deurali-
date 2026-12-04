import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container about-end">
        <span className="eyebrow"><i /> THAT ROUTE ISN’T ON OUR MAP</span>
        <h2>We can’t find that page.</h2>
        <p>Let’s get you back to the right place.</p>
        <Link href="/" className="button button-dark">Back to homepage <span>↗</span></Link>
      </div>
    </section>
  );
}
