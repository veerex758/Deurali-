import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import SectionHeading from "@/components/SectionHeading";
import { nepalPlaces } from "@/lib/content";

export const metadata: Metadata = {
  title: "Nepal travel",
  description: "Explore Nepal's places and experiences, then speak with Deurali Travel about your journey."
};

export default function NepalPage() {
  return (
    <>
      <section className="page-hero page-hero-nepal">
        <div className="page-hero-image" role="img" aria-label="Himalayan mountain range in Nepal" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> THE DEURALI SPECIALIST CONNECTION</span>
          <h1>Nepal is more than<br /><em>a destination.</em></h1>
          <p>A place of connection, culture and extraordinary landscapes. Let’s talk about the journey you have in mind.</p>
          <Link href="/contact#general-enquiry" className="button button-light">Talk about Nepal <span>↗</span></Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="A COUNTRY OF CONTRASTS"
            title="Find your own way into Nepal."
            description="A few places to spark your imagination. These are editorial inspirations, not bookable packages or confirmed itineraries."
          />
          <div className="nepal-place-grid">
            {nepalPlaces.map((place) => (
              <article className="nepal-place" key={place.name}>
                <div className="nepal-place-image" style={{ backgroundImage: `url(${place.image})` }} role="img" aria-label={`${place.name}, Nepal`} />
                <span>{place.tag}</span>
                <h3>{place.name}</h3>
                <p>{place.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-ivory">
        <div className="container nepal-story">
          <div className="nepal-story-image" role="img" aria-label="Lakeside view towards the Annapurna mountains" />
          <div>
            <span className="eyebrow"><i /> A PERSONAL CONNECTION</span>
            <h2>Travel that brings people <em>closer.</em></h2>
            <p>Deurali’s published business profile identifies Nepal as a central specialism. Whether you’re travelling to visit family, rediscover a familiar place or see it for the first time, start by telling us what matters to you.</p>
            <Link href="/flights#flight-enquiry" className="text-link">Make a flight enquiry <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="section section-forest">
        <div className="container">
          <SectionHeading
            eyebrow="LET’S PLAN THE CONVERSATION"
            title="What does Nepal mean to you?"
            description="Share a little about your plans and our team can help you explore the next step."
            light
          />
          <div className="inline-enquiry"><EnquiryForm compact kind="holiday" /></div>
        </div>
      </section>
    </>
  );
}
