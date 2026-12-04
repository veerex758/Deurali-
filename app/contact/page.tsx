import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import { business } from "@/lib/content";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact Deurali Travel",
  description: "Contact Deurali Travel in South Harrow, London."
};

export default function ContactPage() {
  const mapUrl = "https://www.google.com/maps/search/?api=1&query=196+Northolt+Road+South+Harrow+HA2+0EN";

  return (
    <>
      <section className="page-hero page-hero-contact">
        <TravelImage className="page-hero-image" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=85" alt="Quiet mountain lake at dawn" priority sizes="100vw" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> WE’RE HERE TO HELP</span>
          <h1>Every good journey<br />starts with <em>a hello.</em></h1>
          <p>Speak with the Deurali team or send a few details about the journey you are planning.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          <aside className="contact-details">
            <span className="eyebrow"><i /> FIND YOUR WAY TO US</span>
            <h2>Let’s talk <em>travel.</em></h2>
            <div className="contact-detail">
              <span>CALL THE TEAM</span>
              <a href={`tel:${business.phoneHref}`}>{business.phone} ↗</a>
            </div>
            <div className="contact-detail">
              <span>VISIT US</span>
              {business.address.map((line) => <b key={line}>{line}</b>)}
            </div>
            <div className="contact-detail">
              <span>MAP & DIRECTIONS</span>
              <a href={mapUrl} target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
            </div>
            <div className="contact-hours">
              <span>OPENING HOURS</span>
              <p>Please call ahead to confirm current opening hours.</p>
            </div>
          </aside>
          <Reveal className="form-reveal"><div className="form-card" id="general-enquiry">
            <EnquiryForm kind="general" />
          </div></Reveal>
        </div>
      </section>
    </>
  );
}
