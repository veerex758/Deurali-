import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Contact & location" };
export default function ContactPage() {
  return (
    <>
      <section className="page-hero"><div className="site-container"><span className="eyebrow eyebrow-light"><i /> WE ARE HERE TO HELP</span><h1>Let's make<br /><em>your plans easy.</em></h1><p>Speak with the hotel about your stay, dining plans, event requirements or any other question.</p></div></section>
      <section className="page-content"><div className="site-container"><div className="contact-card-grid"><div className="contact-card"><small>CALL THE HOTEL</small><b>+234 909 000 1001</b><p>Publicly listed contact number. Please confirm directly before travelling.</p><a href="tel:+2349090001001">Call now ↗</a></div><div className="contact-card"><small>FIND THE HOTEL</small><b>Kabba, Kogi</b><p>R35H+8P9, Okeola, Iya, Kabba 261101, Kogi State, Nigeria.</p><a href="https://www.google.com/maps/search/?api=1&query=R35H%2B8P9%2C%20Okeola%2C%20Iya%2C%20Kabba%2C%20Kogi%2C%20Nigeria" target="_blank" rel="noreferrer">Open directions ↗</a></div><div className="contact-card"><small>SEND A REQUEST</small><b>Guest enquiries</b><p>Tell us about your visit and the team can follow up with the next steps.</p><Link href="/enquire">Make an enquiry ↗</Link></div></div></div></section>
    </>
  );
}