import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "The stay" };
export default function RoomsPage() {
  return (
    <>
      <section className="page-hero"><div className="site-container"><span className="eyebrow eyebrow-light"><i /> THE DAZABETH STAY</span><h1>Settle in.<br /><em>Feel at home.</em></h1><p>Whether you are visiting for work, family or a little time away, tell our team what kind of stay you have in mind. We will confirm the available room options, rates and details for your dates.</p></div></section>
      <section className="page-content"><div className="site-container form-layout"><div><h2>Your stay, your way.</h2><p>Share your dates, guest count and room preference. Our team will respond with current options. Room preferences submitted here are requests only and do not reserve a room.</p><p>For immediate assistance, call <a href="tel:+2349090001001">+234 909 000 1001</a>.</p></div><div className="contact-card-grid" style={{gridTemplateColumns:"1fr 1fr"}}><div className="contact-card"><small>01 / A SHORT VISIT</small><b>Solo or business</b><p>Let us know your arrival time and preferred dates.</p></div><div className="contact-card"><small>02 / A SHARED STAY</small><b>Couples & friends</b><p>Tell us how many guests will be travelling.</p></div><div className="contact-card"><small>03 / TIME TOGETHER</small><b>Family enquiry</b><p>Share the ages and number of guests so the team can advise.</p></div><div className="contact-card"><small>04 / NOT SURE YET</small><b>Talk it through</b><p>Send a general enquiry and ask the hotel team to guide you.</p></div></div></div><div className="site-container" style={{marginTop:38}}><Link className="button button-dark" href="/enquire?type=room">Enquire about a stay <span>↗</span></Link></div></section>
    </>
  );
}