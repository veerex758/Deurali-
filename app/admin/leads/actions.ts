"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const leadStatuses = new Set(["new", "qualified", "contacted", "in_progress", "escalated", "closed", "spam"]);
const followUpPriorities = new Set(["low", "normal", "high", "urgent"]);

function refreshLeadViews() {
  ["/admin", "/admin/leads", "/admin/qualified", "/admin/flights", "/admin/holidays", "/admin/customers"].forEach((path) => revalidatePath(path));
}

export async function updateLead(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const requestedAssignee = String(formData.get("assigned_to") ?? "");
  if (!uuidPattern.test(id) || !leadStatuses.has(status)) throw new Error("The lead update is not valid.");

  const { supabase, user, profile } = await requireStaff();
  let assignedTo: string | null | undefined;
  if (profile.role === "admin") {
    if (requestedAssignee && !uuidPattern.test(requestedAssignee)) throw new Error("Choose a valid team member.");
    assignedTo = requestedAssignee || null;
    if (assignedTo) {
      const { data: member } = await supabase.from("profiles").select("id")
        .eq("id", assignedTo).eq("is_active", true).in("role", ["staff", "admin"]).maybeSingle();
      if (!member) throw new Error("That team member is not active or cannot be assigned.");
    }
  } else {
    assignedTo = user.id;
  }

  const update = assignedTo === undefined ? { status } : { status, assigned_to: assignedTo };
  const { error } = await supabase.from("leads").update(update).eq("id", id);
  if (error) throw new Error("The lead could not be updated.");

  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: user.id,
    actor_type: profile.role,
    action: "lead.updated",
    entity_type: "lead",
    entity_id: id,
    metadata: { status, assigned_to: assignedTo ?? null }
  });
  if (logError) throw new Error("The lead was updated, but its activity entry could not be recorded.");
  refreshLeadViews();
}

export async function createLeadFollowUp(formData: FormData) {
  const leadId = String(formData.get("lead_id") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);
  const priority = String(formData.get("priority") ?? "normal");
  const dueInput = String(formData.get("due_at") ?? "");
  if (!uuidPattern.test(leadId) || title.length < 3 || !followUpPriorities.has(priority)) {
    throw new Error("The follow-up details are not valid.");
  }
  let dueAt: string | null = null;
  if (dueInput) {
    const parsed = new Date(dueInput);
    if (Number.isNaN(parsed.getTime())) throw new Error("Choose a valid follow-up date.");
    dueAt = parsed.toISOString();
  }

  const { supabase, user, profile } = await requireStaff();
  const { data: lead } = await supabase.from("leads").select("id,full_name").eq("id", leadId).maybeSingle();
  if (!lead) throw new Error("The customer enquiry could not be found.");
  const { data: created, error } = await supabase.from("follow_ups").insert({
    lead_id: leadId,
    title,
    notes: notes || null,
    priority,
    status: "open",
    due_at: dueAt,
    assigned_to: user.id,
    created_by: user.id
  }).select("id").single();
  if (error || !created) throw new Error("The follow-up could not be created.");

  await supabase.from("activity_logs").insert({
    actor_id: user.id,
    actor_type: profile.role,
    action: "follow_up.created",
    entity_type: "follow_up",
    entity_id: created.id,
    metadata: { lead_id: leadId, customer: lead.full_name }
  });
  revalidatePath("/admin/follow-ups");
  revalidatePath("/admin/activity");
  revalidatePath("/admin");
}
