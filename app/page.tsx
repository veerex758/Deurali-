import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { business, destinations } from "@/lib/content";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";
import HowEnquiryWorks from "@/components/HowEnquiryWorks";

export default function HomePage() {
  return (
    <>
      <section className="hero hero-home">
        <TravelImage className="hero-image" src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2200&q=90" alt="Himalayan mountain landscape in Nepal" priority sizes="100vw" objectPosition="center 42%" />
        <div className="hero-shade" />
        <div className="container hero-content">
          <span className="hero-kicker"><i /> INDEPENDENT TRAVEL SPECIALISTS · EST. 2005</span>
          <h1>Some journeys<br />stay with you <em>forever.</em></h1>
          <p>From flights to Nepal to the places still waiting on your map, start with a conversation with people who care about the journey.</p>
          <div className="hero-actions">
            <Link href="/flights#flight-enquiry" className="button button-light">Plan your journey <span>↗</span></Link>
            <Link href="/about-us" className="text-link text-link-light">Discover Deurali <span>→</span></Link>
          </div>
        </div>
        <div className="hero-caption"><span>01 / THE HIMALAYAS</span><span>WHEREVER YOU FLY…</span></div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <div><b>Since 2005</b><span>Independent travel experience</span></div>
          <div><b>Nepal specialists</b><span>A long-standing area of focus</span></div>
          <div><b>South Harrow, London</b><span>Personal, local contact</span></div>
          <div><b>Human support</b><span>Speak directly with our team</span></div>
        </div>
      </section>

      <section className="section section-intro">
        <div className="container intro-grid">
          <div>
            <span className="eyebrow"><i /> THE DEURALI DIFFERENCE</span>
            <h2>Travel is personal.<br /><em>Your service should be too.</em></h2>
          </div>
          <div className="intro-copy">
            <p>Not every journey begins with a booking button. Sometimes it begins with a question, a family plan, a date that might change, or a destination you have been thinking about for years.</p>
            <p>Deurali Travel is an established independent agency with a specialist focus on flights to Nepal. Tell us what you have in mind and our team can help you take the next step.</p>
            <Link href="/about-us" className="text-link">A little more about us <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="section section-destinations">
        <div className="container">
          <SectionHeading
            eyebrow="A WORLD OF POSSIBILITIES"
            title="Where will your story take you?"
            description="Our published travel profile highlights Nepal and international flight enquiries. Tell us where you want to go and we’ll help you explore the next step."
          />
          <div className="destination-grid">
            {destinations.map((destination, index) => (
              <Reveal className={`destination-reveal destination-reveal-${index}`} delay={index * 70} key={destination.name}>
                <Link
                  href={destination.name === "Nepal" ? "/nepal-holidays" : "/flights#flight-enquiry"}
                  className={`destination-card destination-card-${index}`}
                  aria-label={destination.name === "Nepal" ? "Explore Nepal travel inspiration" : "Make an international flight enquiry for " + destination.name}
                >
                  <TravelImage className="destination-photo" src={destination.image} alt={destination.name + " destination photography"} sizes="(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 380px" />
                  <div className="destination-overlay" />
                  <div className="destination-content">
                    <span>{destination.kind === "signature" ? "OUR SPECIALIST FOCUS" : "INTERNATIONAL ENQUIRIES"}</span>
                    <h3>{destination.name}</h3>
                    <p>{destination.note}</p>
                    <b>Explore <i>↗</i></b>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <HowEnquiryWorks />

      <section className="section section-feature">
        <div className="container feature-grid">
          <Reveal className="feature-photo-reveal">
            <div className="feature-photo">
              <TravelImage className="feature-photo-image" src="https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1200&q=85" alt="Phewa Lake and Himalayan mountains near Pokhara" sizes="(max-width: 760px) 100vw, 50vw" />
              <span>A JOURNEY THAT MEANS MORE</span>
            </div>
          </Reveal>
          <div className="feature-copy">
            <span className="eyebrow"><i /> THE NEPAL CONNECTION</span>
            <h2>Closer to the places that feel like <em>home.</em></h2>
            <p>Nepal is at the heart of Deurali’s travel story. Whether you’re planning a visit, reconnecting with family or beginning a new adventure, our team can discuss your flight enquiry and the details that matter to you.</p>
            <Link href="/nepal-holidays" className="button button-dark">Explore Nepal <span>↗</span></Link>
          </div>
        </div>
      </section>

      <section className="section section-cta">
        <div className="container cta-inner">
          <div>
            <span className="eyebrow eyebrow-gold"><i /> YOUR NEXT CHAPTER STARTS HERE</span>
            <h2>Tell us where<br />you want to go.</h2>
            <p>A few details are all it takes to start a conversation.</p>
          </div>
          <div className="cta-actions">
            <Link href="/flights#flight-enquiry" className="button button-light">Make a flight enquiry <span>↗</span></Link>
            <a href={`tel:${business.phoneHref}`} className="cta-phone">Or call {business.phone}</a>
          </div>
          <span className="cta-watermark" aria-hidden="true">D</span>
        </div>
      </section>
    </>
  );
}
