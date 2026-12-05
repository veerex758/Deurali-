import NovaChat from "./nova-chat";

const trips = [
  { name: "Maldives", type: "ISLAND ESCAPES", detail: "Slow mornings, turquoise water and private-island inspiration.", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=85", price: "A little further from ordinary" },
  { name: "Kyoto, Japan", type: "CULTURE & DISCOVERY", detail: "Quiet temples, beautiful traditions and streets made for wandering.", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=85", price: "A journey with a story" },
  { name: "Cape Town", type: "CITY & NATURE", detail: "Ocean views, mountain horizons and a vibrant food scene.", image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1000&q=85", price: "Adventure meets elegance" }
];

export default function NovaVoyagePage() {
  return (
    <>
      <header className="nova-header">
        <a className="nova-brand" href="/novavoyage" aria-label="NovaVoyage home"><span className="nova-mark">N</span><span>nova<span>voyage</span><small>TRAVEL, CURATED AROUND YOU</small></span></a>
        <nav aria-label="NovaVoyage navigation"><a href="#journeys">Journeys</a><a href="#story">Our approach</a><a href="#contact">Contact</a></nav>
        <a className="nova-header-cta" href="#contact">Plan your escape <span>↗</span></a>
      </header>

      <main>
        <section className="nova-hero">
          <div className="nova-hero-image" role="img" aria-label="Aerial view of a tropical island surrounded by turquoise ocean" />
          <div className="nova-hero-shade" />
          <div className="nova-hero-copy">
            <span className="nova-eyebrow"><i /> YOUR NEXT CHAPTER STARTS HERE</span>
            <h1>The world is wide.<br/>Make it <em>personal.</em></h1>
            <p>Thoughtful travel inspiration, meaningful experiences and a little help turning “one day” into “let’s go”.</p>
            <div className="nova-hero-actions"><a className="nova-button nova-button-light" href="#journeys">Explore journeys <span>↗</span></a><a className="nova-text-link" href="#story">Discover our approach <span>→</span></a></div>
          </div>
          <div className="nova-hero-bottom"><span>CURATED FOR THE CURIOUS</span><span>01 — 03 / THE WORLD AWAITS</span></div>
        </section>

        <section className="nova-intro" id="story">
          <div><span className="nova-eyebrow nova-eyebrow-dark"><i/> THE NOVAVOYAGE WAY</span><h2>Not just places.<br/><em>Perspectives.</em></h2></div>
          <div className="nova-intro-copy"><p>We believe the best journeys are shaped around the person taking them. Whether you’re dreaming of a quiet island, a culture-rich city or a once-in-a-lifetime adventure, the first step is a conversation.</p><p>NovaVoyage is a fictional travel-agency concept created to demonstrate a modern customer experience. Destination ideas are inspiration, not live offers or confirmed packages.</p><a href="#contact" className="nova-inline-link">Let’s start a conversation <span>↗</span></a></div>
        </section>

        <section className="nova-journeys" id="journeys">
          <div className="nova-section-head"><div><span className="nova-eyebrow nova-eyebrow-dark"><i/> FIND YOUR SOMEWHERE</span><h2>Journeys worth <em>looking forward to.</em></h2></div><p>A few ideas to get your imagination moving. Tell us what speaks to you and we’ll help you explore the possibilities.</p></div>
          <div className="nova-trip-grid">{trips.map((trip, index) => <article className="nova-trip-card" key={trip.name}><div className="nova-trip-image" style={{backgroundImage:`url("${trip.image}")`}}><span>0{index+1}</span></div><div className="nova-trip-copy"><small>{trip.type}</small><h3>{trip.name}</h3><p>{trip.detail}</p><a href="#contact">Explore the idea <span>↗</span></a></div></article>)}</div>
        </section>

        <section className="nova-note">
          <div className="nova-note-image" role="img" aria-label="Scenic mountain landscape at sunset" />
          <div className="nova-note-copy"><span className="nova-eyebrow"><i/> A MORE THOUGHTFUL KIND OF TRAVEL</span><h2>Every great trip<br/>starts with <em>you.</em></h2><p>Your pace. Your people. Your version of the world. Tell us what you have in mind and let’s shape the next step together.</p><a className="nova-button nova-button-light" href="#contact">Start planning <span>↗</span></a></div>
        </section>

        <section className="nova-contact" id="contact"><div><span className="nova-eyebrow nova-eyebrow-dark"><i/> HAVE A PLACE IN MIND?</span><h2>Let’s make room<br/>for <em>somewhere new.</em></h2><p>Chat with the NovaVoyage demo assistant to explore destinations and shape a travel enquiry.</p></div><div className="nova-contact-action"><span className="nova-contact-orb">✳</span><b>Your travel conversation starts here.</b><p>Ask about destinations, trip ideas or what details to prepare.</p><button type="button" onClick={() => window.dispatchEvent(new Event("novavoyage:open-chat"))}>Chat with NovaVoyage <span>↗</span></button></div></section>
      </main>

      <footer className="nova-footer"><a className="nova-brand nova-brand-footer" href="/novavoyage"><span className="nova-mark">N</span><span>nova<span>voyage</span><small>TRAVEL, CURATED AROUND YOU</small></span></a><p>Concept travel experience · Demo brand by Rexnora</p><span>© 2026 NovaVoyage · Fictional demonstration</span></footer>
      <NovaChat />
    </>
  );
}
