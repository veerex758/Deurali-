import { supabaseRpc } from "@/lib/supabase-rest";

type LeadForAutomation = {
  id: string;
  reference_code: string;
  enquiry_type: "flight" | "holiday" | "general";
  full_name: string;
  email: string;
  phone: string;
  origin?: string | null;
  destination?: string | null;
  departure_date?: string | null;
  return_date?: string | null;
  holiday_destination?: string | null;
  travel_window?: string | null;
  qualification_score?: number | null;
  source?: string | null;
};

type BusinessSettings = {
  business_name?: string;
  team_notification_email?: string | null;
  auto_acknowledgement_enabled?: boolean;
};

type ResendResult = { status: "sent" | "failed" | "skipped"; id?: string; reason?: string };

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character] ?? character);
}

async function sendWithResend(to: string, subject: string, html: string, idempotencyKey: string): Promise<ResendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { status: "skipped", reason: "Resend API key or verified sender address is not configured." };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
      signal: AbortSignal.timeout(15000)
    });
    const payload = await response.json().catch(() => ({})) as { id?: string; message?: string; name?: string };
    if (!response.ok || !payload.id) {
      return { status: "failed", reason: (payload.message || payload.name || "Resend rejected the email.").slice(0, 900) };
    }
    return { status: "sent", id: payload.id };
  } catch {
    return { status: "failed", reason: "Resend could not be reached. The enquiry remains saved for staff review." };
  }
}

async function logNotification(
  secret: string,
  lead: LeadForAutomation,
  eventType: "team_notification" | "customer_acknowledgement",
  recipient: string | null,
  result: ResendResult
) {
  try {
    await supabaseRpc("agent_log_notification", {
      p_agent_secret: secret,
      p_lead_id: lead.id,
      p_event_type: eventType,
      p_recipient: recipient || "not configured",
      p_status: result.status,
      p_provider_message_id: result.id || null,
      p_error_message: result.reason || null
    });
  } catch {
    // Delivery is independent from the lead save. A logging outage must not lose the enquiry.
  }
}

async function sendTrackedEmail(
  secret: string,
  lead: LeadForAutomation,
  eventType: "team_notification" | "customer_acknowledgement",
  recipient: string | null,
  enabled: boolean,
  subject: string,
  html: string
) {
  if (!enabled) {
    await logNotification(secret, lead, eventType, recipient, { status: "skipped", reason: "Disabled in business settings." });
    return;
  }
  if (!recipient) {
    await logNotification(secret, lead, eventType, null, { status: "skipped", reason: "Recipient is not configured in Business Settings." });
    return;
  }

  let claim: { send_allowed?: boolean } | null = null;
  try {
    claim = await supabaseRpc("agent_begin_notification", {
      p_agent_secret: secret,
      p_lead_id: lead.id,
      p_event_type: eventType,
      p_recipient: recipient
    });
  } catch {
    return;
  }
  if (!claim?.send_allowed) return;

  const result = await sendWithResend(recipient, subject, html, "deurali-" + lead.id + "-" + eventType);
  await logNotification(secret, lead, eventType, recipient, result);
}

export async function runLeadAutomation(lead: LeadForAutomation) {
  const secret = process.env.DEURALI_AGENT_SECRET;
  if (!secret || !lead.id || !lead.reference_code) return;

  try {
    await supabaseRpc("agent_prepare_lead", {
      p_agent_secret: secret,
      p_lead_id: lead.id
    });
  } catch {
    // Lead capture remains successful even if routing/follow-up automation needs staff attention.
  }

  let settings: BusinessSettings = {};
  try {
    settings = await supabaseRpc<BusinessSettings>("agent_get_business_settings", {
      p_agent_secret: secret
    });
  } catch {
    // Defaults below are intentionally conservative.
  }

  const businessName = escapeHtml(settings.business_name || "Deurali Travel");
  const name = escapeHtml(lead.full_name);
  const reference = escapeHtml(lead.reference_code);
  const type = escapeHtml(lead.enquiry_type);
  const details = lead.enquiry_type === "flight"
    ? "<p><b>Route:</b> " + escapeHtml(lead.origin || "To confirm") + " → " + escapeHtml(lead.destination || "To confirm") + "</p><p><b>Travel:</b> " + escapeHtml(lead.departure_date || "Date to confirm") + (lead.return_date ? " · Return " + escapeHtml(lead.return_date) : "") + "</p>"
    : "<p><b>Destination:</b> " + escapeHtml(lead.holiday_destination || "To discuss") + "</p><p><b>Travel window:</b> " + escapeHtml(lead.travel_window || "To discuss") + "</p>";
  const baseStyle = "font-family:Arial,sans-serif;color:#23362c;line-height:1.6;max-width:620px;margin:auto;padding:24px";
  const teamHtml = '<div style="' + baseStyle + '"><h2>' + businessName + ' · New ' + type + ' enquiry</h2><p>A customer enquiry has been captured and saved.</p><p><b>Reference:</b> ' + reference + '</p><p><b>Customer:</b> ' + name + '</p><p><b>Email:</b> ' + escapeHtml(lead.email) + '</p><p><b>Phone:</b> ' + escapeHtml(lead.phone) + '</p>' + details + '<p><b>Qualification:</b> ' + Number(lead.qualification_score || 0) + '/100</p><p>Please review the record in the staff dashboard. This is an enquiry, not a confirmed booking or quote.</p></div>';
  const customerHtml = '<div style="' + baseStyle + '"><h2>Thank you for contacting ' + businessName + '</h2><p>Hello ' + name + ',</p><p>We have received your ' + type + ' enquiry. Your reference is <b>' + reference + '</b>.</p>' + details + '<p>A member of the team can review your request and discuss the next steps. This acknowledgement is not a flight reservation, confirmed holiday package, fare quote or booking confirmation.</p><p>Thank you,<br/>' + businessName + '</p></div>';

  await sendTrackedEmail(
    secret, lead, "team_notification", settings.team_notification_email || null,
    Boolean(settings.team_notification_email),
    "New " + lead.enquiry_type + " enquiry · " + lead.reference_code,
    teamHtml
  );
  await sendTrackedEmail(
    secret, lead, "customer_acknowledgement", lead.email,
    settings.auto_acknowledgement_enabled !== false,
    "We received your enquiry · " + lead.reference_code,
    customerHtml
  );
}
