"use server";
import {revalidatePath} from "next/cache";
import {requireAdministrator,requireStaff} from "@/lib/admin";
import {getServerSupabase} from "@/lib/supabase-server";
async function getDb(){const db=await getServerSupabase();if(!db)throw new Error("Dazabeth database is not configured.");return db;}
export async function updateEnquiryStatus(formData:FormData){
 const staff=await requireStaff(),id=String(formData.get("id")||""),status=String(formData.get("status")||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["new","contacted","in_progress","closed","spam"].includes(status))throw new Error("Invalid enquiry update.");
 const db=await getDb(),{error}=await db.from("enquiries").update({status,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error("Could not update enquiry.");
 await db.from("activity_logs").insert({actor_id:staff.id,actor_type:staff.role,action:"enquiry_status_updated",entity_type:"enquiry",entity_id:id,metadata:{status}});
 revalidatePath("/admin");revalidatePath("/admin/enquiries");
}
export async function updateFollowUpStatus(formData:FormData){
 const staff=await requireStaff(),id=String(formData.get("id")||""),status=String(formData.get("status")||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["open","in_progress","completed","cancelled"].includes(status))throw new Error("Invalid task update.");
 const db=await getDb(),{error}=await db.from("follow_ups").update({status,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error("Could not update follow-up.");
 await db.from("activity_logs").insert({actor_id:staff.id,actor_type:staff.role,action:"follow_up_status_updated",entity_type:"follow_up",entity_id:id,metadata:{status}});
 revalidatePath("/admin");revalidatePath("/admin/follow-ups");
}
export async function createKnowledge(formData:FormData){
 const staff=await requireAdministrator(),title=String(formData.get("title")||"").trim().slice(0,160),category=String(formData.get("category")||"general"),content=String(formData.get("content")||"").trim().slice(0,4000);
 if(title.length<3||content.length<10||!["rooms","dining","events","contact","policies","general"].includes(category))throw new Error("Please enter a title, category and useful information.");
 const db=await getDb(),{error}=await db.from("knowledge_base").insert({title,category,content,approval_status:"pending",is_published:false,created_by:staff.id});
 if(error)throw new Error("Could not save the information.");revalidatePath("/admin/knowledge");
}
export async function updateKnowledgeApproval(formData:FormData){
 const staff=await requireAdministrator(),id=String(formData.get("id")||""),action=String(formData.get("action")||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["approve","unpublish"].includes(action))throw new Error("Invalid knowledge update.");
 const update=action==="approve"?{approval_status:"approved",is_published:true,approved_by:staff.id,approved_at:new Date().toISOString()}:{approval_status:"pending",is_published:false,approved_by:null,approved_at:null};
 const db=await getDb(),{error}=await db.from("knowledge_base").update(update).eq("id",id);
 if(error)throw new Error("Could not update knowledge entry.");revalidatePath("/admin/knowledge");
}
export async function updateHotelSettings(formData:FormData){
 const staff=await requireAdministrator(),businessName=String(formData.get("business_name")||"").trim().slice(0,120),phone=String(formData.get("phone")||"").trim().slice(0,30),address=String(formData.get("address")||"").trim().slice(0,250),email=String(formData.get("notification_email")||"").trim().slice(0,254);
 if(businessName.length<3||phone.length<7||address.length<8)throw new Error("Please complete the hotel profile.");
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error("Enter a valid notification email.");
 const db=await getDb(),{error}=await db.from("hotel_settings").update({business_name:businessName,phone,address,notification_email:email||null,updated_by:staff.id,updated_at:new Date().toISOString()}).eq("singleton",true);
 if(error)throw new Error("Could not update hotel settings.");revalidatePath("/admin/settings");
}
