import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import SectionHeading from "@/components/SectionHeading";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";
import HowEnquiryWorks from "@/components/HowEnquiryWorks";

export const metadata: Metadata = {
  title: "Flight enquiries",
  description: "Send Deurali Travel your flight route, dates and passenger details so the team can follow up."
};

export default function FlightsPage() {
  return (
    <>
      <section className="page-hero page-hero-flights">
        <TravelImage className="page-hero-image" src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=85" alt="Commercial aircraft flying above the clouds" priority sizes="100vw" objectPosition="center 55%" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> FLIGHT ENQUIRIES</span>
          <h1>Your journey.<br /><em>Handled personally.</em></h1>
          <p>Share your route and travel details. Our team can review your request and follow up with the next steps.</p>
        </div>
      </section>

      <section className="section">
        <div className="container enquiry-layout">
          <aside className="enquiry-aside">
            <span className="eyebrow"><i /> START WITH THE DETAILS</span>
            <h2>Let’s get your journey <em>in motion.</em></h2>
            <p>From the route you have in mind to the dates and passenger details, a little information helps us understand what you need.</p>
            <div className="aside-rule" />
            <h4>Prefer to speak?</h4>
            <a className="aside-phone" href="tel:+442089527061">0208 952 7061 ↗</a>
            <p>Deurali Travel<br />196 Northolt Road, South Harrow<br />London HA2 0EN</p>
            <div className="note-card">
              <span>PLEASE NOTE</span>
              <p>This form sends a flight enquiry only. Fares, schedules and availability must be confirmed by the travel team. No ticket is issued through this website.</p>
            </div>
          </aside>
          <Reveal className="form-reveal"><div id="flight-enquiry" className="form-card">
            <EnquiryForm kind="flight" />
          </div></Reveal>
        </div>
      </section>

      <HowEnquiryWorks />

      <section className="section section-forest">
        <div className="container split-note">
          <SectionHeading eyebrow="A CLEARER WAY TO START" title="Good journeys begin with good information." light />
          <p>Tell us what you know. If plans are still taking shape, that’s fine too. Our team can follow up to clarify the details before any booking is confirmed.</p>
        </div>
      </section>
    </>
  );
}
