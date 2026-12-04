import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms preview",
  description: "Draft terms information for the private Deurali Travel concept website."
};

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="terms-panel">
          <span className="eyebrow"><i /> PRIVATE CONCEPT PREVIEW</span>
          <h1 className="section-title">Website terms</h1>
          <div className="preview-alert">
            <strong>Draft for review — not Deurali's approved booking terms.</strong>
            <p>This concept is not a live booking service. The business's current approved terms must replace this draft before launch.</p>
          </div>
          <h2>Enquiries only</h2>
          <p>Sending a form through the proposed website is a request for the travel team to review your details. It is not an offer, quotation, reservation, ticket or confirmed booking.</p>
          <h2>Fares and availability</h2>
          <p>Any fare, itinerary, schedule, supplier inclusion or availability would need to be checked and confirmed by the Deurali team through its authorised process. No live inventory or ticketing connection is represented in this preview.</p>
          <h2>Holiday information</h2>
          <p>Destination photographs and editorial descriptions are inspiration only. They do not represent a confirmed package, itinerary, price, supplier or availability.</p>
          <h2>Financial protection and legal terms</h2>
          <p>No blanket claim about ATOL or other financial protection is made here. The applicable protection, if any, depends on the specific service and booking documentation. Deurali must approve its current legal terms and protection wording before a public launch.</p>
          <h2>Approval before launch</h2>
          <p>The final terms must be supplied or approved by Deurali and checked against the services actually offered. Existing approved booking terms take precedence over this concept text.</p>
        </div>
      </div>
    </section>
  );
}
