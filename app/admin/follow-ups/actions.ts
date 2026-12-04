"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";

const allowedStatuses = new Set(["open", "in_progress", "completed", "cancelled"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function updateFollowUpStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!uuidPattern.test(id) || !allowedStatuses.has(status)) {
    throw new Error("The follow-up update was not valid.");
  }

  const { supabase, user, profile } = await requireStaff();
  const { error } = await supabase
    .from("follow_ups")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error("The follow-up could not be updated.");

  await supabase.from("activity_logs").insert({
    actor_id: user.id,
    actor_type: profile.role,
    action: "follow_up.status_updated",
    entity_type: "follow_up",
    entity_id: id,
    metadata: { status }
  });

  revalidatePath("/admin/follow-ups");
  revalidatePath("/admin");
}
