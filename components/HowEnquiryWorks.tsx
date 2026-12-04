import Link from "next/link";

const steps = [
  { number: "01", title: "Tell us what you have in mind", copy: "Share your route, dates or the kind of holiday you are considering. It is fine if some details are still taking shape." },
  { number: "02", title: "Our team reviews the details", copy: "A member of the Deurali team can review your enquiry and follow up to clarify the information needed." },
  { number: "03", title: "Confirm the next step together", copy: "Any fare, availability or travel arrangement must be checked and confirmed with you before it is treated as final." }
];

export default function HowEnquiryWorks() {
  return (
    <section className="section enquiry-steps">
      <div className="container">
        <div className="enquiry-steps-heading">
          <span className="eyebrow"><i /> A MORE PERSONAL WAY TO PLAN</span>
          <h2>Clear steps.<br /><em>People at the centre.</em></h2>
          <p>Start with an enquiry, not a guess. Deurali’s team can help you understand what comes next.</p>
        </div>
        <div className="enquiry-step-grid">
          {steps.map((step) => (
            <article className="enquiry-step" key={step.number}>
              <span>{step.number}</span><h3>{step.title}</h3><p>{step.copy}</p>
            </article>
          ))}
        </div>
        <div className="enquiry-steps-footer">
          <p><b>Established in 2005.</b> Independent travel specialists with a focus on Nepal flight enquiries.</p>
          <Link href="/contact" className="text-link">Talk to the team <span>↗</span></Link>
        </div>
      </div>
    </section>
  );
}
