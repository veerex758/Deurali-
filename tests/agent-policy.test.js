import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanVisitorMessage,
  hasExplicitContactConsent,
  isAllowedAgentTool,
  isValidConversationId
} from "../lib/agent-policy.js";

test("accepts a concise visitor message and rejects blank or oversized input", () => {
  assert.equal(cleanVisitorMessage("  Hello Deurali  "), "Hello Deurali");
  assert.equal(cleanVisitorMessage("  "), "");
  assert.equal(cleanVisitorMessage("x".repeat(2001)), "");
});

test("allows only the four approved assistant tools", () => {
  assert.equal(isAllowedAgentTool("search_verified_services"), true);
  assert.equal(isAllowedAgentTool("get_nepal_destination"), true);
  assert.equal(isAllowedAgentTool("save_customer_enquiry"), true);
  assert.equal(isAllowedAgentTool("escalate_to_staff"), true);
  assert.equal(isAllowedAgentTool("get_live_flight_prices"), false);
  assert.equal(isAllowedAgentTool("confirm_booking"), false);
  assert.equal(isAllowedAgentTool("run_sql"), false);
});

test("requires an explicit boolean consent selection", () => {
  assert.equal(hasExplicitContactConsent(true), true);
  assert.equal(hasExplicitContactConsent(false), false);
  assert.equal(hasExplicitContactConsent("yes"), false);
  assert.equal(hasExplicitContactConsent(1), false);
});

test("accepts UUID conversation identifiers only", () => {
  assert.equal(isValidConversationId("a5b3d6ae-7d7a-4b73-b7ad-7b0c614cd47e"), true);
  assert.equal(isValidConversationId("not-a-uuid"), false);
  assert.equal(isValidConversationId(""), false);
});
