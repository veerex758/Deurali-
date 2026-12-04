const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+()\d\s.-]{7,30}$/;

function clean(value, limit) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function count(value, fallback) {
  const parsed = Number(value ?? fallback);
  return Number.isInteger(parsed) ? parsed : NaN;
}

/**
 * Pure validation shared by the API route and Node's built-in test runner.
 * @param {Record<string, unknown>} input
 * @param {{today?: string}} options
 * @returns {{ok: true, data: Record<string, unknown>} | {ok: false, error: string}}
 */
export function validateEnquiry(input, options = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Please send a valid enquiry form." };
  }
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  if (clean(String(input.website ?? ""), 200)) {
    return { ok: false, error: "We could not process that enquiry." };
  }

  const enquiryType = clean(String(input.enquiry_type ?? "general"), 20);
  if (!["flight", "general", "holiday"].includes(enquiryType)) {
    return { ok: false, error: "Please choose a valid enquiry type." };
  }

  const fullName = clean(String(input.name ?? ""), 160);
  const email = clean(String(input.email ?? ""), 254).toLowerCase();
  const phone = clean(String(input.phone ?? ""), 30);
  const message = clean(String(input.message ?? ""), 4000);

  if (fullName.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!emailPattern.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!phonePattern.test(phone)) return { ok: false, error: "Please enter a valid phone number." };
  if (input.contact_consent !== "yes") {
    return { ok: false, error: "Please confirm that Deurali Travel may use these details to respond." };
  }

  const data = {
    enquiry_type: enquiryType,
    full_name: fullName,
    email,
    phone,
    message,
    status: "new",
    consent_to_contact: true
  };

  if (enquiryType === "flight") {
    const origin = clean(String(input.origin ?? ""), 120);
    const destination = clean(String(input.destination ?? ""), 120);
    const departureDate = clean(String(input.departure_date ?? ""), 10);
    const journeyType = clean(String(input.journey_type ?? "return"), 20);
    const returnDate = clean(String(input.return_date ?? ""), 10);
    const adults = count(input.adults, 1);
    const children = count(input.children, 0);
    const infants = count(input.infants, 0);
    const travelClass = clean(String(input.travel_class ?? "Economy"), 40);

    if (!origin || !destination) return { ok: false, error: "Please enter both departure and destination." };
    if (!validDate(departureDate) || departureDate < today) {
      return { ok: false, error: "Please choose a valid departure date that is not in the past." };
    }
    if (!["return", "one_way"].includes(journeyType)) {
      return { ok: false, error: "Please choose a valid journey type." };
    }
    if (journeyType === "return") {
      if (!validDate(returnDate) || returnDate < departureDate) {
        return { ok: false, error: "The return date must be on or after your departure date." };
      }
    }
    if (![adults, children, infants].every(Number.isInteger)) {
      return { ok: false, error: "Please enter valid passenger numbers." };
    }
    if (adults < 1 || adults > 9 || children < 0 || children > 8 || infants < 0 || infants > 8) {
      return { ok: false, error: "Please check the passenger counts." };
    }
    if (adults + children + infants > 9 || infants > adults) {
      return { ok: false, error: "Please check the total passengers and infant-to-adult ratio." };
    }

    Object.assign(data, {
      origin,
      destination,
      departure_date: departureDate,
      return_date: journeyType === "return" ? returnDate : null,
      journey_type: journeyType,
      adults,
      children,
      infants,
      travel_class: travelClass
    });
  } else {
    Object.assign(data, {
      interest: clean(String(input.interest ?? "General enquiry"), 120)
    });
  }

  return { ok: true, data };
}
