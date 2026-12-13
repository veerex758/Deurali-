import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Events & conferences" };
export default function EventsPage() {
  return (
    <>
      <section className="page-hero"><div className="site-container"><span className="eyebrow eyebrow-light"><i /> GATHER AT DAZABETH</span><h1>Bring people<br /><em>together.</em></h1><p>Planning a meeting, celebration or conference in Kabba? Tell us about the occasion and the hotel team can confirm which spaces and arrangements are available.</p></div></section>
      <section className="page-content"><div className="site-container"><h2>Start with the details.</h2><p>Share the date, type of gathering, estimated attendance and any setup requirements. We will treat your submission as an enquiry, not a confirmed venue booking.</p><div className="contact-card-grid"><div className="contact-card"><small>MEETINGS</small><b>Business gatherings</b><p>Ask about a suitable space for your meeting or work session.</p></div><div className="contact-card"><small>CELEBRATIONS</small><b>Special occasions</b><p>Tell us what you are celebrating and what matters most.</p></div><div className="contact-card"><small>CONFERENCES</small><b>Professional events</b><p>Discuss dates, guest numbers, equipment and arrangements.</p></div></div><div style={{marginTop:35}}><Link className="button button-dark" href="/enquire?type=event">Make an event enquiry <span>↗</span></Link></div></div></section>
    </>
  );
}