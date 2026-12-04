import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { holidayEnquiryCategories } from "@/lib/content";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Other holiday enquiries",
  description: "Talk to Deurali Travel about UK, Europe and cruise holiday enquiry categories."
};

export default function OtherHolidaysPage() {
  return (
    <>
      <section className="page-hero page-hero-holidays">
        <TravelImage className="page-hero-image" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=85" alt="Coastal travel landscape" priority sizes="100vw" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> MORE WAYS TO GET AWAY</span>
          <h1>There’s a whole world<br />beyond the <em>everyday.</em></h1>
          <p>Have a destination in mind? Start a conversation with Deurali Travel about your holiday enquiry.</p>
          <Link href="/contact#general-enquiry" className="button button-light">Discuss your plans <span>↗</span></Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="IDEAS TO EXPLORE"
            title="Where could time away take you?"
            description="These are enquiry categories shown on Deurali’s existing website. They are not advertised packages, prices or confirmed inventory."
          />
          <div className="holiday-grid">
            {holidayEnquiryCategories.map((item) => (
              <Reveal className="editorial-card-reveal" key={item.title}>
                <article className="holiday-card">
                  <TravelImage className="holiday-image" src={item.image} alt={item.title + " travel inspiration"} sizes="(max-width: 760px) 100vw, 33vw" />
                  <div className="holiday-card-copy">
                    <span>{item.label}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <Link href="/contact#general-enquiry" className="text-link">Ask about this <b>↗</b></Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="editorial-note">Availability and services vary. Please contact the team to confirm what can currently be arranged.</p>
        </div>
      </section>

      <section className="section section-forest">
        <div className="container split-note">
          <SectionHeading eyebrow="MADE A LITTLE MORE PERSONAL" title="Tell us what a good holiday looks like." light />
          <div>
            <p>Destination, dates, who is travelling and the kind of experience you want. We can start with the details you already know.</p>
            <Link href="/contact#general-enquiry" className="button button-light">Make an enquiry <span>↗</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
