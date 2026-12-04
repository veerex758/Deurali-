const allowedTools = new Set([
  "search_verified_services",
  "get_nepal_destination",
  "save_customer_enquiry",
  "escalate_to_staff"
]);

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isAllowedAgentTool(name) {
  return typeof name === "string" && allowedTools.has(name);
}

export function isValidConversationId(value) {
  return typeof value === "string" && uuidPattern.test(value);
}

export function cleanVisitorMessage(value) {
  if (typeof value !== "string") return "";
  const message = value.trim();
  return message.length > 0 && message.length <= 2000 ? message : "";
}

export function hasExplicitContactConsent(value) {
  return value === true;
}
