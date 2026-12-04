import test from "node:test";
import assert from "node:assert/strict";
import { validateEnquiry } from "../lib/enquiry-validation.js";

const base = {
  enquiry_type: "flight",
  name: "Alex Traveller",
  email: "alex@example.com",
  phone: "+44 7700 900123",
  contact_consent: "yes",
  origin: "London Heathrow",
  destination: "Kathmandu",
  departure_date: "2027-01-10",
  return_date: "2027-01-24",
  journey_type: "return",
  adults: "2",
  children: "1",
  infants: "1",
  travel_class: "Economy"
};

test("accepts a valid return flight enquiry", () => {
  const result = validateEnquiry(base, { today: "2026-12-04" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.full_name, "Alex Traveller");
    assert.equal(result.data.return_date, "2027-01-24");
    assert.equal(result.data.adults, 2);
  }
});

test("accepts a valid one-way enquiry without a return date", () => {
  const result = validateEnquiry({ ...base, journey_type: "one_way", return_date: "" }, { today: "2026-12-04" });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.data.return_date, null);
});

test("rejects a return date before departure", () => {
  const result = validateEnquiry({ ...base, return_date: "2027-01-09" }, { today: "2026-12-04" });
  assert.equal(result.ok, false);
});

test("rejects departure dates in the past", () => {
  const result = validateEnquiry({ ...base, departure_date: "2026-12-03" }, { today: "2026-12-04" });
  assert.equal(result.ok, false);
});

test("rejects more infants than adults", () => {
  const result = validateEnquiry({ ...base, adults: "1", infants: "2" }, { today: "2026-12-04" });
  assert.equal(result.ok, false);
});

test("rejects malformed email and missing consent", () => {
  assert.equal(validateEnquiry({ ...base, email: "not-an-email" }, { today: "2026-12-04" }).ok, false);
  assert.equal(validateEnquiry({ ...base, contact_consent: "" }, { today: "2026-12-04" }).ok, false);
});

test("rejects a filled honeypot field", () => {
  const result = validateEnquiry({ ...base, website: "spam" }, { today: "2026-12-04" });
  assert.equal(result.ok, false);
});


test("accepts a valid holiday enquiry without flight-only fields", () => {
  const result = validateEnquiry({
    enquiry_type: "holiday",
    name: "Alex Traveller",
    email: "alex@example.com",
    phone: "+44 7700 900123",
    contact_consent: "yes",
    interest: "Nepal",
    message: "Culture and nature"
  }, { today: "2026-12-04" });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.enquiry_type, "holiday");
    assert.equal(result.data.interest, "Nepal");
  }
});

test("accepts a valid general contact enquiry", () => {
  const result = validateEnquiry({
    enquiry_type: "general",
    name: "Alex Traveller",
    email: "alex@example.com",
    phone: "+44 7700 900123",
    contact_consent: "yes",
    interest: "General enquiry"
  }, { today: "2026-12-04" });

  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.data.enquiry_type, "general");
});

test("rejects invalid calendar dates and malformed phone numbers", () => {
  assert.equal(validateEnquiry({ ...base, departure_date: "2027-02-30" }, { today: "2026-12-04" }).ok, false);
  assert.equal(validateEnquiry({ ...base, phone: "phone-me" }, { today: "2026-12-04" }).ok, false);
});

test("rejects passenger totals above nine even when individual counts are in range", () => {
  const result = validateEnquiry({
    ...base,
    adults: "5",
    children: "3",
    infants: "2"
  }, { today: "2026-12-04" });
  assert.equal(result.ok, false);
});

test("rejects unsupported enquiry types and non-object input without throwing", () => {
  assert.equal(validateEnquiry({ ...base, enquiry_type: "booking" }, { today: "2026-12-04" }).ok, false);
  for (const value of [null, undefined, "not-an-object", 42, [], false]) {
    const result = validateEnquiry(value, { today: "2026-12-04" });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /valid enquiry form/i);
  }
});
