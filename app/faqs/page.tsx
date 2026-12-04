import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about Deurali Travel enquiries, flight details and getting in touch."
};

const questions = [
  {
    question: "Can I book or pay for a ticket on this website?",
    answer: "No. This concept website collects an enquiry for the Deurali team to review. It does not take payment, issue tickets or confirm a reservation."
  },
  {
    question: "Can the website show live flight prices or seat availability?",
    answer: "No. Live fares, schedules and seat availability are not connected to this preview. The travel team must check current options through its authorised booking process."
  },
  {
    question: "Which destinations can I ask about?",
    answer: "Deurali's published profile highlights a specialist focus on Nepal and flight enquiries for destinations including Hong Kong, India, Brunei and elsewhere around the world. The team can confirm whether it can assist with a particular route."
  },
  {
    question: "Can I ask about holidays in the UK, Europe or cruises?",
    answer: "Those categories appear on Deurali's existing website, but the current pages do not publish confirmed packages, itineraries or prices. Please contact the team to check what can currently be arranged."
  },
  {
    question: "What details should I include in a flight enquiry?",
    answer: "Your departure and destination airports or cities, travel dates, one-way or return preference, passenger counts and a way for the team to contact you. Do not include passport numbers or payment-card details in the enquiry form."
  },
  {
    question: "Where is Deurali Travel based?",
    answer: "The published customer-facing address is 196 Northolt Road, South Harrow, London, HA2 0EN, United Kingdom. The published telephone number is 0208 952 7061."
  }
];

export default function FaqPage() {
  return (
    <>
      <section className="page-hero page-hero-about">
        <div className="page-hero-image" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> A FEW HELPFUL ANSWERS</span>
          <h1>Good to know<br /><em>before you go.</em></h1>
          <p>Clear answers about enquiries, travel details and how to reach the Deurali team.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="FREQUENTLY ASKED QUESTIONS" title="Start with the essentials." description="These answers describe the capabilities of this concept preview and the services currently stated on Deurali's public website." />
          <div className="faq-list">
            {questions.map((item) => (
              <article className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="page-bottom-cta">
            <Link href="/contact" className="button button-dark">Still have a question? Contact us <span>↗</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
