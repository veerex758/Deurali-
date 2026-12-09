"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";

export default function NepalEnquiryForm() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch("/api/nepal/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: string; reference_code?: string };
      if (!response.ok) throw new Error(result.error || "We could not submit the enquiry. Please try again.");
      form.reset();
      setStatus({ kind: "success", text: result.reference_code ? "Your enquiry has been recorded. Reference: " + result.reference_code + "." : "Your enquiry has been recorded." });
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "Please try again or contact Deurali directly." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="np-form" onSubmit={submit} aria-busy={busy}>
      <div className="np-form-heading"><span className="np-eyebrow">A FEW DETAILS TO GET STARTED</span><h2>Tell us about <em>your journey.</em></h2><p>Share what you have in mind. The team will need to confirm current services, details and availability.</p></div>
      <div className="np-form-grid">
        <label>Full name<input name="full_name" autoComplete="name" minLength={2} maxLength={160} required placeholder="Your name"/></label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" pattern="[+()0-9 .-]{7,30}" maxLength={30} required placeholder="+977… or international number"/></label>
        <label>What are you interested in?
          <select name="enquiry_type" defaultValue="trekking" required>
            <option value="trekking">Trekking &amp; mountain journeys</option><option value="adventure">Adventure activities</option><option value="wildlife">Wildlife &amp; nature</option><option value="culture">Culture &amp; heritage</option><option value="holiday">Tailor-made holiday</option><option value="accommodation">Hotels &amp; accommodation</option><option value="general">Other travel enquiry</option>
          </select>
        </label>
        <label>Preferred destination<input name="destination" maxLength={140} placeholder="e.g. Pokhara, Chitwan, Everest region"/></label>
        <label>Travel window<input name="travel_window" maxLength={160} placeholder="e.g. October 2027, flexible"/></label>
        <label>Earliest travel date<input name="travel_start_date" type="date" min={new Date().toISOString().slice(0,10)}/></label>
        <label>Latest travel date<input name="travel_end_date" type="date" min={new Date().toISOString().slice(0,10)}/></label>
        <label>Number of travellers<input name="party_size" type="number" min="1" max="50" placeholder="e.g. 2"/></label>
        <label className="np-form-full">Experiences or requirements<input name="interests" maxLength={500} placeholder="Trekking level, family needs, accommodation preferences…"/></label>
        <label className="np-form-full">Tell us a little more<textarea name="message" rows={4} maxLength={2500} placeholder="What would make this journey right for you?"/></label>
      </div>
      <label className="np-consent"><input type="checkbox" name="contact_consent" value="yes" required/><span>I agree Deurali Travel &amp; Tours may use these details to respond to this enquiry. Please read the <Link href="/nepal/privacy" target="_blank">Nepal preview privacy notice</Link>.</span></label>
      <div className="np-honeypot" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <button className="np-button np-button-dark" type="submit" disabled={busy}>{busy ? "Sending enquiry…" : "Send travel enquiry"} <span>↗</span></button>
      <p className={"np-form-status" + (status ? " " + status.kind : "")} role="status" aria-live="polite">{status?.text ?? ""}</p>
      <p className="np-form-privacy">This is an enquiry, not a booking. Prices, itineraries, availability and arrangements require confirmation by Deurali. Submissions remain disabled in this preview until the business approves data handling.</p>
    </form>
  );
}