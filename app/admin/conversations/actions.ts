"use server";
import {revalidatePath} from "next/cache";
import {requireStaff} from "@/lib/admin-auth";
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validStatuses=new Set(["active","resolved","archived"]);
export async function updateConversationStatus(formData:FormData) {
  const id=String(formData.get("id")??""); const status=String(formData.get("status")??"");
  if(!uuidPattern.test(id)||!validStatuses.has(status)) throw new Error("The conversation update is invalid.");
  const {supabase,user,profile}=await requireStaff();
  const {error}=await supabase.from("conversations").update({status}).eq("id",id);
  if(error) throw new Error("The conversation status could not be updated.");
  await supabase.from("activity_logs").insert({actor_id:user.id,actor_type:profile.role,action:"conversation.status_updated",entity_type:"conversation",entity_id:id,metadata:{status}});
  revalidatePath("/admin/conversations"); revalidatePath("/admin/conversations/"+id); revalidatePath("/admin/activity");
}
