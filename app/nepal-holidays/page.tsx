import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import SectionHeading from "@/components/SectionHeading";
import { nepalPlaces } from "@/lib/content";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Nepal travel",
  description: "Explore Nepal's places and experiences, then speak with Deurali Travel about your journey."
};

export default function NepalPage() {
  return (
    <>
      <section className="page-hero page-hero-nepal">
        <TravelImage className="page-hero-image" src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2000&q=85" alt="Himalayan mountain range in Nepal" priority sizes="100vw" objectPosition="center 45%" />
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
              <Reveal className="editorial-card-reveal" key={place.name}>
                <article className="nepal-place">
                  <TravelImage className="nepal-place-image" src={place.image} alt={place.name + ", Nepal"} sizes="(max-width: 760px) 100vw, 33vw" />
                  <span>{place.tag}</span>
                  <h3>{place.name}</h3>
                  <p>{place.description}</p>
                  <Link href="/contact#general-enquiry" className="text-link">Discuss this destination <b>↗</b></Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-ivory">
        <div className="container nepal-story">
          <TravelImage className="nepal-story-image" src="https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1200&q=85" alt="Lakeside view towards the Annapurna mountains" sizes="(max-width: 760px) 100vw, 50vw" />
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
