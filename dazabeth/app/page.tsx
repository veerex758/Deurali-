import Image from "next/image";
import Link from "next/link";

const images = {
  hero: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2200&q=90",
  room: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=85",
  dining: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85",
  event: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1100&q=85",
  lounge: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
};

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <Image className="hero-image" src={images.hero} alt="Warmly lit contemporary hotel exterior at dusk" fill priority sizes="100vw" unoptimized />
        <div className="hero-vignette" />
        <div className="site-container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow eyebrow-light"><i /> A WARMER WELCOME IN KABBA</span>
            <h1>Make room for<br /><em>better moments.</em></h1>
            <p>A thoughtful place to stay, reconnect and gather. Discover Dazabeth Hotels in the heart of Kabba, Kogi State.</p>
            <div className="hero-actions">
              <Link className="button button-gold" href="/enquire">Enquire about a stay <span>↗</span></Link>
              <a className="button-quiet" href="#experience">Discover Dazabeth <span>↓</span></a>
            </div>
          </div>
          <div className="hero-side-note"><span>01 — 03</span><i /><span>STAY · DINE · GATHER</span></div>
        </div>
        <div className="hero-bottom-line"><span>DAZABETH HOTELS</span><span>OKEOLA, KABBA · KOGI STATE</span></div>
      </section>

      <section className="quick-strip">
        <div className="site-container quick-grid">
          <div><span className="quick-icon">⌂</span><span><b>A place to stay</b><small>Make a room enquiry</small></span></div>
          <div><span className="quick-icon">✳</span><span><b>Time well spent</b><small>Ask about dining</small></span></div>
          <div><span className="quick-icon">◇</span><span><b>Moments together</b><small>Discuss your event</small></span></div>
          <div className="quick-call"><span><small>Speak with the hotel</small><b>+234 909 000 1001</b></span><a href="tel:+2349090001001" aria-label="Call Dazabeth Hotels">↗</a></div>
        </div>
      </section>

      <section className="section intro-section" id="experience">
        <div className="site-container intro-grid">
          <div>
            <span className="eyebrow"><i /> THE DAZABETH EXPERIENCE</span>
            <h2>Arrive as you are.<br /><em>Feel at ease.</em></h2>
          </div>
          <div className="intro-copy">
            <p>Some visits are for a night away. Others are for a family gathering, a business trip or a day worth celebrating. Whatever brings you to Kabba, the best experiences begin with a warm welcome and the details taken care of.</p>
            <p>Tell our team what you have in mind. We will help you understand the available options and the next steps.</p>
            <Link className="text-link" href="/contact">A little more about the location <span>↗</span></Link>
          </div>
        </div>
      </section>

      <section className="section experience-section" id="stay">
        <div className="site-container">
          <div className="section-heading">
            <div><span className="eyebrow"><i /> A PLACE FOR EVERY KIND OF VISIT</span><h2>Stay, savour<br /><em>and celebrate.</em></h2></div>
            <p>From a restful overnight stay to time spent around the table or with your guests, begin with the experience you are planning.</p>
          </div>
          <div className="experience-grid">
            <Link className="experience-card experience-card-large" href="/rooms">
              <Image src={images.room} alt="Softly lit contemporary guest room interior" fill sizes="(max-width: 760px) 100vw, 55vw" unoptimized />
              <span className="card-shade" />
              <span className="card-index">01 / ACCOMMODATION</span>
              <span className="card-copy"><b>The stay</b><small>Find the right stay for your visit.</small><i>Explore rooms ↗</i></span>
            </Link>
            <Link className="experience-card" href="/#dining">
              <Image src={images.dining} alt="An elegant dining room prepared for guests" fill sizes="(max-width: 760px) 100vw, 40vw" unoptimized />
              <span className="card-shade" />
              <span className="card-index">02 / DINING</span>
              <span className="card-copy"><b>Food & drink</b><small>Ask about dining and bar options.</small><i>Discover dining ↗</i></span>
            </Link>
            <Link className="experience-card" href="/events">
              <Image src={images.event} alt="An event room set for a formal gathering" fill sizes="(max-width: 760px) 100vw, 40vw" unoptimized />
              <span className="card-shade" />
              <span className="card-index">03 / GATHERINGS</span>
              <span className="card-copy"><b>Events & occasions</b><small>Start planning a gathering.</small><i>Explore events ↗</i></span>
            </Link>
          </div>
          <p className="image-note">Photography is illustrative in this concept preview. Property-owned images should replace these references before public launch.</p>
        </div>
      </section>

      <section className="section dining-section" id="dining">
        <div className="site-container split-feature">
          <div className="split-image">
            <Image src={images.lounge} alt="A calm, warmly furnished hotel lounge" fill sizes="(max-width: 760px) 100vw, 52vw" unoptimized />
            <span className="image-stamp">DAZABETH<br />HOSPITALITY</span>
          </div>
          <div className="split-copy">
            <span className="eyebrow"><i /> THE PLEASURE OF SLOWING DOWN</span>
            <h2>Good company.<br /><em>Unhurried moments.</em></h2>
            <p>Whether you are meeting over a meal, unwinding after the day or organising a get-together, let us know what you need. Our team can confirm the current dining and bar options directly.</p>
            <Link className="button button-dark" href="/enquire?type=dining">Ask about dining <span>↗</span></Link>
          </div>
        </div>
      </section>

      <section className="gather-section">
        <div className="gather-overlay" />
        <div className="site-container gather-inner">
          <span className="eyebrow eyebrow-light"><i /> FOR THE MOMENTS THAT BRING US TOGETHER</span>
          <h2>A setting for<br /><em>your next occasion.</em></h2>
          <p>Planning a meeting, celebration or conference in Kabba? Share your date and requirements and the hotel team can discuss the spaces and arrangements available.</p>
          <Link className="button button-gold" href="/events">Plan an event enquiry <span>↗</span></Link>
        </div>
      </section>

      <section className="section location-section">
        <div className="site-container location-grid">
          <div>
            <span className="eyebrow"><i /> FIND YOUR WAY TO US</span>
            <h2>In Kabba.<br /><em>Easy to find.</em></h2>
            <p>Find Dazabeth Hotels in Okeola, Iya, Kabba, Kogi State. Call ahead to confirm your arrival details and any arrangements for your stay.</p>
            <div className="location-details">
              <span>R35H+8P9, Okeola, Iya</span>
              <span>Kabba 261101, Kogi State, Nigeria</span>
              <a href="tel:+2349090001001">+234 909 000 1001</a>
            </div>
            <a className="text-link" href="https://www.google.com/maps/search/?api=1&query=R35H%2B8P9%2C%20Okeola%2C%20Iya%2C%20Kabba%2C%20Kogi%2C%20Nigeria" target="_blank" rel="noreferrer">Open directions <span>↗</span></a>
          </div>
          <div className="map-card">
            <div className="map-grid-lines" />
            <div className="map-pin"><span>✦</span></div>
            <span className="map-caption">DAZABETH HOTELS LTD</span>
            <span className="map-subcaption">OKEOLA · KABBA · KOGI</span>
            <a href="https://www.google.com/maps/search/?api=1&query=R35H%2B8P9%2C%20Okeola%2C%20Iya%2C%20Kabba%2C%20Kogi%2C%20Nigeria" target="_blank" rel="noreferrer">View on map ↗</a>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="site-container faq-grid">
          <div><span className="eyebrow"><i /> GOOD TO KNOW</span><h2>Before you<br /><em>arrive.</em></h2><p>Have a question before making plans? Start here, or ask our guest assistant for help with your enquiry.</p></div>
          <div className="faq-list">
            <details><summary>How do I check room availability?</summary><p>Send an enquiry with your preferred dates and the hotel team will confirm the current options. An enquiry is not a confirmed reservation.</p></details>
            <details><summary>Can I ask about event or conference arrangements?</summary><p>Yes. Share your event date, expected attendance and requirements. The hotel team will confirm the spaces and arrangements available.</p></details>
            <details><summary>How can I confirm current room rates?</summary><p>Rates may vary by room type and date. Please contact the hotel directly for current pricing before making payment.</p></details>
            <details><summary>Where is Dazabeth Hotels located?</summary><p>Public listings place Dazabeth Hotels Ltd at Okeola, Iya, Kabba, Kogi State, Nigeria. Please call ahead to verify directions.</p></details>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="site-container closing-inner">
          <div><span className="eyebrow eyebrow-light"><i /> YOUR NEXT STAY STARTS WITH A CONVERSATION</span><h2>We look forward<br />to welcoming <em>you.</em></h2></div>
          <div className="closing-actions"><Link className="button button-gold" href="/enquire">Make an enquiry <span>↗</span></Link><a href="tel:+2349090001001">Or call +234 909 000 1001</a></div>
        </div>
      </section>
    </>
  );
}