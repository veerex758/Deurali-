"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";

type EnquiryKind = "flight" | "general" | "holiday";

function localDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function EnquiryForm({
  compact = false,
  kind = "flight"
}: {
  compact?: boolean;
  kind?: EnquiryKind;
}) {
  const [journeyType, setJourneyType] = useState<"return" | "one_way">("return");
  const [departureDate, setDepartureDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: "error" | "success"; message: string } | null>(null);
  const minDate = localDateString();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, enquiry_type: kind, journey_type: journeyType })
      });
      const result = await response.json() as { error?: string; reference_code?: string };
      if (!response.ok) throw new Error(result.error || "We could not send your enquiry. Please call the team.");
      form.reset();
      setJourneyType("return");
      setDepartureDate("");
      setStatus({
        kind: "success",
        message: result.reference_code
          ? `Your enquiry has been received. Reference: ${result.reference_code}.`
          : "Thank you. Your enquiry has been received."
      });
    } catch (error) {
      setStatus({
        kind: "error",
        message: error instanceof Error ? error.message : "We could not process that enquiry. Please call the team."
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={busy ? "enquiry-form is-submitting" : "enquiry-form"} onSubmit={submit} aria-busy={busy}>
      {!compact ? (
        <div className="form-intro">
          <span className="eyebrow"><i /> A LITTLE ABOUT YOUR PLANS</span>
          <h3>{kind === "flight" ? "Tell us where you’d like to fly." : "Let’s talk about your plans."}</h3>
          <p>Share the details you know. Our team can follow up to clarify the rest.</p>
        </div>
      ) : null}

      <div className="form-grid">
        {kind === "flight" ? (
          <>
            <label>Flying from
              <input name="origin" autoComplete="off" placeholder="e.g. London Heathrow" maxLength={120} required />
            </label>
            <label>Flying to
              <input name="destination" autoComplete="off" placeholder="e.g. Kathmandu" maxLength={120} required />
            </label>
          </>
        ) : null}

        <label>Your name
          <input name="name" autoComplete="name" placeholder="Full name" maxLength={160} required />
        </label>
        <label>Email address
          <input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
        </label>
        <label>Phone number
          <input type="tel" name="phone" autoComplete="tel" placeholder="+44…" maxLength={30} pattern="[+()0-9 .-]{7,30}" title="Enter a valid phone number using digits, spaces or + ( ) - ." required />
        </label>

        {kind === "flight" ? (
          <>
            <label>Departure date
              <input type="date" name="departure_date" min={minDate} value={departureDate} onChange={(event) => setDepartureDate(event.target.value)} required />
            </label>
            <label>Journey type
              <select name="journey_type" value={journeyType} onChange={(event) => setJourneyType(event.target.value as "return" | "one_way")}>
                <option value="return">Return</option>
                <option value="one_way">One way</option>
              </select>
            </label>
            {journeyType === "return" ? (
              <label>Return date
                <input type="date" name="return_date" min={departureDate || minDate} required />
              </label>
            ) : null}
            <label>Adults
              <input type="number" name="adults" min="1" max="9" defaultValue="1" required />
            </label>
            <label>Children (2–11)
              <input type="number" name="children" min="0" max="8" defaultValue="0" required />
            </label>
            <label>Infants (under 2)
              <input type="number" name="infants" min="0" max="8" defaultValue="0" required />
            </label>
            <label>Travel class
              <select name="travel_class" defaultValue="Economy">
                <option>Economy</option>
                <option>Premium economy</option>
                <option>Business</option>
                <option>First</option>
                <option>Not sure yet</option>
              </select>
            </label>
          </>
        ) : (
          <label>What are you interested in?
            <select name="interest" defaultValue="Holiday enquiry">
              <option>Holiday enquiry</option>
              <option>Nepal travel</option>
              <option>International flights</option>
              <option>Something else</option>
            </select>
          </label>
        )}

        <label className="full-field">Anything else we should know?
          <textarea name="message" rows={4} maxLength={4000} placeholder="Dates, preferences, questions or other details…" />
          <span className="field-hint">Please do not include passport numbers, payment details or other sensitive information.</span>
        </label>
      </div>

      <label className="consent-row">
        <input type="checkbox" name="contact_consent" value="yes" required />
        <span>I agree that Deurali Travel may use these details to respond to this enquiry. <Link href="/privacy">Read the preview privacy notice</Link>.</span>
      </label>

      <div className="visually-hidden" aria-hidden="true">
        <label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <button className="button button-primary form-submit" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send enquiry"} <span aria-hidden="true">↗</span>
      </button>

      <p id="enquiry-result" className={status ? `form-status ${status.kind === "error" ? "is-error" : "is-success"}` : "form-status"} role="status" aria-live="polite">
        {status?.message ?? ""}
      </p>
      <p className="form-privacy">
        This private preview is not a booking service. Do not submit real personal information until Deurali approves the live privacy and enquiry process.
      </p>
    </form>
  );
}
