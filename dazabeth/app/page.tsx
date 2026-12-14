import Image from "next/image";
import Link from "next/link";

const visual = {
  hero: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2400&q=90",
  suite: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=88",
  dining: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=88",
  gathering: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1800&q=88",
  detail: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=88",
  pool: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1500&q=88"
};

export default function HomePage() {
  return (
    <div className="luxury-home">
      <section className="luxury-hero">
        <Image src={visual.hero} alt="Elegant hotel suite with warm natural light" fill priority sizes="100vw" unoptimized className="luxury-hero-photo" />
        <div className="luxury-hero-shade" />
        <div className="luxury-hero-content site-container">
          <span className="luxury-kicker"><i /> A DIFFERENT KIND OF WELCOME · KABBA, NIGERIA</span>
          <h1>Stay a little<br /><em>closer to calm.</em></h1>
          <p>Thoughtful hospitality for the moments that matter. Discover a more considered way to stay, meet and celebrate at Dazabeth Hotels.</p>
          <div className="luxury-hero-actions">
            <Link className="luxury-button" href="/enquire">Begin your enquiry <span>↗</span></Link>
            <Link className="luxury-text-link" href="/rooms">Explore the stay <span>↓</span></Link>
          </div>
        </div>
        <div className="luxury-hero-foot site-container">
          <span>DAZABETH HOTELS <b>·</b> OKEOLA, KABBA</span>
          <span>KOGI STATE · NIGERIA</span>
          <span>SCROLL TO DISCOVER ↓</span>
        </div>
        <div className="luxury-hero-index">01 <i /> 04</div>
      </section>

      <section className="luxury-intro">
        <div className="site-container luxury-intro-grid">
          <span className="luxury-kicker dark"><i /> THE DAZABETH POINT OF VIEW</span>
          <div>
            <h2>Not simply a place<br />to stay. <em>A place to feel.</em></h2>
            <p>Some journeys call for quiet. Others bring people together. However you arrive in Kabba, Dazabeth is here to make the experience feel considered from the first conversation.</p>
            <Link className="luxury-inline-link" href="/contact">Discover our location <span>↗</span></Link>
          </div>
          <div className="luxury-intro-aside">
            <span className="luxury-monogram">D.</span>
            <p>HOSPITALITY, WITH<br />A SENSE OF PLACE.</p>
          </div>
        </div>
      </section>

      <section className="luxury-experience">
        <div className="site-container">
          <div className="luxury-section-head">
            <div><span className="luxury-kicker dark"><i /> MAKE YOUR TIME YOUR OWN</span><h2>Three ways to<br /><em>experience Dazabeth.</em></h2></div>
            <p>Whether you are planning an overnight visit, a meal or a gathering, start with what matters to you. Our team can confirm the details and options currently available.</p>
          </div>
          <div className="luxury-cards">
            <Link href="/rooms" className="luxury-card luxury-card-tall">
              <Image src={visual.suite} alt="Quietly elegant hotel room interior" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
              <span className="luxury-card-overlay" />
              <span className="luxury-card-number">01 / THE STAY</span>
              <span className="luxury-card-copy"><small>REST, RESET, RETURN</small><b>A room to<br /><em>call your own.</em></b><i>Explore accommodation ↗</i></span>
            </Link>
            <Link href="/enquire?type=dining" className="luxury-card">
              <Image src={visual.dining} alt="Beautifully arranged dining table" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
              <span className="luxury-card-overlay" />
              <span className="luxury-card-number">02 / THE TABLE</span>
              <span className="luxury-card-copy"><small>GOOD FOOD, GOOD COMPANY</small><b>Make time<br /><em>to savour.</em></b><i>Ask about dining ↗</i></span>
            </Link>
            <Link href="/events" className="luxury-card">
              <Image src={visual.gathering} alt="Elegant event setting prepared for a celebration" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
              <span className="luxury-card-overlay" />
              <span className="luxury-card-number">03 / THE GATHERING</span>
              <span className="luxury-card-copy"><small>BRING EVERYONE TOGETHER</small><b>Moments worth<br /><em>remembering.</em></b><i>Explore events ↗</i></span>
            </Link>
          </div>
          <p className="luxury-disclaimer">The photography shown is illustrative and not confirmed as Dazabeth Hotels property imagery. Official hotel photographs and verified facility details should be added before final public launch.</p>
        </div>
      </section>

      <section className="luxury-quote">
        <div className="luxury-quote-image"><Image src={visual.detail} alt="Warm contemporary hospitality interior" fill sizes="50vw" unoptimized /></div>
        <div className="luxury-quote-copy">
          <span className="luxury-kicker"><i /> THE DETAILS MAKE THE DIFFERENCE</span>
          <h2>Arrive with a plan.<br /><em>Leave room for more.</em></h2>
          <p>Tell us what brings you to Kabba. A short stay, time with family, a business visit or a special occasion — our team will help you take the next step.</p>
          <Link className="luxury-button light" href="/enquire">Talk to our team <span>↗</span></Link>
          <span className="luxury-quote-mark">“</span>
        </div>
      </section>

      <section className="luxury-events">
        <Image src={visual.pool} alt="Resort-style pool and hotel grounds" fill sizes="100vw" unoptimized />
        <div className="luxury-events-shade" />
        <div className="site-container luxury-events-content">
          <span className="luxury-kicker"><i /> FOR THE OCCASIONS THAT BRING US TOGETHER</span>
          <h2>Make it a moment<br /><em>to remember.</em></h2>
          <p>Considering a celebration, meeting or private gathering? Share your plans and let the hotel team discuss suitable arrangements with you.</p>
          <Link className="luxury-button" href="/events">Plan your occasion <span>↗</span></Link>
        </div>
      </section>

      <section className="luxury-location">
        <div className="site-container luxury-location-grid">
          <div>
            <span className="luxury-kicker dark"><i /> FIND US IN KABBA</span>
            <h2>A sense of place.<br /><em>A warm welcome.</em></h2>
            <p>Dazabeth Hotels is listed in Okeola, Iya, Kabba, Kogi State. For directions and arrival arrangements, please contact the hotel team before travelling.</p>
            <div className="luxury-address"><span>OKEOLA, IYA</span><b>Kabba 261101, Kogi State, Nigeria</b><a href="tel:+2349090001001">+234 909 000 1001</a></div>
            <a className="luxury-inline-link" href="https://www.google.com/maps/search/?api=1&query=R35H%2B8P9%2C%20Okeola%2C%20Iya%2C%20Kabba%2C%20Kogi%2C%20Nigeria" target="_blank" rel="noreferrer">Get directions <span>↗</span></a>
          </div>
          <div className="luxury-location-card">
            <span className="luxury-location-mark">D.</span>
            <span>DAZABETH HOTELS</span>
            <small>OKEOLA · KABBA · KOGI STATE</small>
            <a href="https://www.google.com/maps/search/?api=1&query=R35H%2B8P9%2C%20Okeola%2C%20Iya%2C%20Kabba%2C%20Kogi%2C%20Nigeria" target="_blank" rel="noreferrer">OPEN IN MAPS ↗</a>
          </div>
        </div>
      </section>

      <section className="luxury-faq">
        <div className="site-container luxury-faq-grid">
          <div><span className="luxury-kicker dark"><i /> BEFORE YOU ARRIVE</span><h2>A few things<br /><em>worth knowing.</em></h2><p>For anything more specific, our guest assistant can help you start an enquiry.</p></div>
          <div className="luxury-faq-list">
            <details><summary>How do I check room availability?<span>＋</span></summary><p>Send your preferred dates through the enquiry form. The hotel team will confirm current availability. An enquiry is not a confirmed reservation.</p></details>
            <details><summary>Can I enquire about an event?<span>＋</span></summary><p>Yes. Include your date, expected attendance and requirements. The team can discuss the options currently available.</p></details>
            <details><summary>How can I confirm rates and policies?<span>＋</span></summary><p>Contact the hotel directly for current rates, payment instructions and policies before making a payment.</p></details>
          </div>
        </div>
      </section>

      <section className="luxury-final">
        <div className="site-container luxury-final-inner">
          <span className="luxury-kicker"><i /> YOUR TIME AT DAZABETH STARTS HERE</span>
          <h2>We would be delighted<br />to <em>welcome you.</em></h2>
          <div><Link className="luxury-button" href="/enquire">Make an enquiry <span>↗</span></Link><a href="tel:+2349090001001">Or call +234 909 000 1001</a></div>
        </div>
      </section>
    </div>
  );
}
