import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Preview privacy notice",
  description: "Draft privacy information for the private Deurali Nepal concept preview.",
  robots: { index: false, follow: false },
};

export default function NepalPreviewPrivacyPage() {
  return (
    <section className="np-section">
      <article className="np-wrap np-privacy">
        <span className="np-eyebrow">PRIVATE CONCEPT WEBSITE · DRAFT</span>
        <h1>Preview privacy <em>notice.</em></h1>
        <p className="np-privacy-alert"><b>This is not Deurali’s approved privacy policy.</b> The enquiry form is disabled in this preview. Do not submit real customer details, passport information, payment information or other sensitive personal data.</p>
        <h2>Before the website can accept enquiries</h2>
        <p>Deurali must confirm the correct legal business identity and provide an approved privacy notice explaining who controls the information, why it is collected, the lawful basis for processing, who receives it, how long it is retained, whether it is transferred across borders, and how people can exercise their privacy rights or raise a complaint.</p>
        <h2>How this concept is designed to work</h2>
        <p>When the business has approved the workflow and authorised activation, submitted enquiry details are designed to be stored in a separate Nepal enquiry table in the connected business database and made available to authorised staff through a restricted dashboard. Nepal enquiries are kept separate from the existing UK lead list.</p>
        <h2>AI assistant</h2>
        <p>The Nepal assistant is designed to answer using published business-reference records. Chat messages are not saved by the Nepal assistant route. Visitors should not enter passport, payment, bank, password or other sensitive information into chat.</p>
        <h2>Contact and approval</h2>
        <p>Contact information shown on this concept website comes from public directory listings and must be reconfirmed by the company before use. The final privacy contact, business controller details and retention periods have not yet been approved.</p>
        <p><Link className="np-underlink" href="/nepal/plan-your-trip">Return to trip planning ↗</Link></p>
      </article>
    </section>
  );
}