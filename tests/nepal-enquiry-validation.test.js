import test from "node:test";
import assert from "node:assert/strict";
import { validateNepalEnquiry } from "../lib/nepal-enquiry-validation.js";

const valid = {
  full_name: "Test Traveller",
  email: "traveller@example.com",
  phone: "+977 9800000000",
  enquiry_type: "trekking",
  destination: "Annapurna region",
  travel_window: "October 2027",
  party_size: "2",
  message: "Interested in a guided trek.",
  contact_consent: "yes",
};

test("accepts a valid Nepal trip enquiry", () => {
  const result = validateNepalEnquiry(valid, { today: "2026-12-09" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.email, "traveller@example.com");
    assert.equal(result.data.party_size, 2);
    assert.equal(result.data.contact_consent, true);
  }
});

test("requires explicit contact consent", () => {
  assert.equal(validateNepalEnquiry({ ...valid, contact_consent: "" }).ok, false);
});

test("rejects spam honeypot submissions", () => {
  assert.equal(validateNepalEnquiry({ ...valid, website: "spam" }).ok, false);
});

test("rejects invalid or reversed dates", () => {
  assert.equal(validateNepalEnquiry({ ...valid, travel_start_date: "2027-14-50" }, { today: "2026-12-09" }).ok, false);
  assert.equal(validateNepalEnquiry({ ...valid, travel_start_date: "2027-10-20", travel_end_date: "2027-10-10" }, { today: "2026-12-09" }).ok, false);
});

test("rejects bad phone numbers and oversized party counts", () => {
  assert.equal(validateNepalEnquiry({ ...valid, phone: "abc123" }).ok, false);
  assert.equal(validateNepalEnquiry({ ...valid, party_size: "100" }).ok, false);
});