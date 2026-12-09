const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const phonePattern = /^[+()\\d\\s.-]{7,30}$/;
const categories = new Set(["trekking", "adventure", "wildlife", "culture", "holiday", "accommodation", "general"]);

function clean(value, limit) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function validDate(value) {
  if (!value) return true;
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Pure validator shared by the route handler and Node's built-in test runner. */
export function validateNepalEnquiry(input, options = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Please send a valid enquiry." };
  }
  if (clean(String(input.website ?? ""), 200)) return { ok: false, error: "We could not process this enquiry." };

  const full_name = clean(input.full_name, 160);
  const email = clean(input.email, 254).toLowerCase();
  const phone = clean(input.phone, 30);
  const enquiry_type = clean(input.enquiry_type, 24);
  const destination = clean(input.destination, 140);
  const travel_window = clean(input.travel_window, 160);
  const travel_start_date = clean(input.travel_start_date, 10);
  const travel_end_date = clean(input.travel_end_date, 10);
  const interests = clean(input.interests, 500);
  const message = clean(input.message, 2500);
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const rawParty = input.party_size === "" || input.party_size == null ? null : Number(input.party_size);
  const party_size = rawParty == null ? null : rawParty;

  if (full_name.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!emailPattern.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!phonePattern.test(phone)) return { ok: false, error: "Please enter a valid phone number." };
  if (!categories.has(enquiry_type)) return { ok: false, error: "Please choose a valid travel interest." };
  if (input.contact_consent !== "yes" && input.contact_consent !== true) {
    return { ok: false, error: "Please agree that Deurali may use these details to respond to your enquiry." };
  }
  if (!validDate(travel_start_date) || !validDate(travel_end_date)) {
    return { ok: false, error: "Please enter valid travel dates." };
  }
  if (travel_start_date && travel_start_date < today) return { ok: false, error: "The start date cannot be in the past." };
  if (travel_end_date && travel_start_date && travel_end_date < travel_start_date) {
    return { ok: false, error: "The end date must be on or after the start date." };
  }
  if (party_size !== null && (!Number.isInteger(party_size) || party_size < 1 || party_size > 50)) {
    return { ok: false, error: "Party size must be between 1 and 50." };
  }

  return {
    ok: true,
    data: {
      enquiry_type, full_name, email, phone, destination, travel_window,
      travel_start_date: travel_start_date || null,
      travel_end_date: travel_end_date || null,
      party_size, interests, message, contact_consent: true,
    },
  };
}