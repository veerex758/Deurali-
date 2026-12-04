"use server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin-auth";

const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i;
const zones=new Set(["Europe/London","Africa/Lagos","UTC"]);
export async function saveBusinessSettings(formData:FormData) {
  const {supabase,user}=await requireAdmin();
  const businessName=String(formData.get("business_name")??"").trim().slice(0,120);
  const rawEmail=String(formData.get("team_notification_email")??"").trim().toLowerCase();
  const timezone=String(formData.get("timezone")??"Europe/London");
  const delay=Number(formData.get("follow_up_delay_hours")??24);
  const flightAssignee=String(formData.get("flight_assignee_id")??"");
  const holidayAssignee=String(formData.get("holiday_assignee_id")??"");
  if(businessName.length<2) throw new Error("Enter a valid business name.");
  if(rawEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) throw new Error("Enter a valid team notification email.");
  if(!zones.has(timezone)) throw new Error("Choose a supported business timezone.");
  if(!Number.isInteger(delay)||delay<1||delay>720) throw new Error("The follow-up delay must be between 1 and 720 hours.");
  for(const id of [flightAssignee,holidayAssignee]){
    if(id&&!uuidPattern.test(id)) throw new Error("Choose an active team member.");
    if(id){
      const {data}=await supabase.from("profiles").select("id").eq("id",id).eq("is_active",true).in("role",["staff","admin"]).maybeSingle();
      if(!data) throw new Error("One selected team member is not active.");
    }
  }
  const {error}=await supabase.from("business_settings").update({
    business_name:businessName,
    team_notification_email:rawEmail||null,
    timezone,
    auto_acknowledgement_enabled:formData.get("auto_acknowledgement_enabled")==="on",
    auto_follow_up_enabled:formData.get("auto_follow_up_enabled")==="on",
    follow_up_delay_hours:delay,
    flight_assignee_id:flightAssignee||null,
    holiday_assignee_id:holidayAssignee||null,
    updated_by:user.id,
    updated_at:new Date().toISOString()
  }).eq("singleton",true);
  if(error) throw new Error("Business settings could not be saved.");
  await supabase.from("activity_logs").insert({
    actor_id:user.id,actor_type:"admin",action:"business_settings.updated",entity_type:"business_settings",
    metadata:{business_name:businessName,auto_acknowledgement_enabled:formData.get("auto_acknowledgement_enabled")==="on",auto_follow_up_enabled:formData.get("auto_follow_up_enabled")==="on"}
  });
  revalidatePath("/admin/settings"); revalidatePath("/admin"); revalidatePath("/admin/follow-ups");
}
