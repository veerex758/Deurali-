import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { values } from "@/lib/content";
import TravelImage from "@/components/TravelImage";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About Deurali Travel",
  description: "Learn about Deurali Travel, an independent travel agency established in 2005."
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero page-hero-about">
        <TravelImage className="page-hero-image" src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85" alt="Mountain peaks in natural light" priority sizes="100vw" />
        <div className="page-hero-shade" />
        <div className="container page-hero-content">
          <span className="hero-kicker"><i /> OUR STORY · ESTABLISHED 2005</span>
          <h1>Experience is built<br />one journey <em>at a time.</em></h1>
          <p>An independent travel agency with a long-standing focus on Nepal and a belief in personal service.</p>
        </div>
      </section>

      <section className="section">
        <div className="container about-intro">
          <div>
            <span className="eyebrow"><i /> WHO WE ARE</span>
            <h2>A travel company with roots, relationships and <em>real people.</em></h2>
          </div>
          <div>
            <p>Deurali Travel’s published company story dates its beginnings to 2005. The agency describes a specialist focus on air travel to Nepal, alongside enquiries for destinations including Hong Kong, India, Brunei and elsewhere around the world.</p>
            <p>Its approach is grounded in helpful, experienced travel support and attention to the details that make each journey different.</p>
            <Link href="/contact" className="text-link">Meet us in South Harrow <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="section section-ivory">
        <div className="container">
          <SectionHeading eyebrow="WHAT WE BELIEVE" title="The details make the difference." description="A service philosophy shaped around listening, clarity and human support." />
          <div className="values-grid">
            {values.map((value) => (
              <Reveal className="value-card-reveal" key={value.number}>
                <article className="value-card">
                  <span>{value.number}</span>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-forest">
        <div className="container about-end">
          <span className="eyebrow eyebrow-gold"><i /> WHEREVER YOU FLY…</span>
          <h2>Let’s make the next journey <em>yours.</em></h2>
          <Link href="/flights#flight-enquiry" className="button button-light">Start an enquiry <span>↗</span></Link>
        </div>
      </section>
    </>
  );
}
