import { NextRequest,NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getAdminClient } from "@/lib/supabase-admin";
import { validateEnquiry } from "@/lib/validation";
export const runtime="nodejs";
export async function POST(request:NextRequest){
  try{
    const input=await request.json() as Record<string,unknown>;
    if(typeof input.website==="string"&&input.website.trim())return NextResponse.json({ok:true,referenceCode:"DZ-RECEIVED"});
    const validation=validateEnquiry(input);
    if(!("value" in validation))return NextResponse.json({error:validation.error},{status:400});
    const db=getAdminClient();
    if(!db)return NextResponse.json({error:"The enquiry service is being configured. Please call +234 909 000 1001."},{status:503});
    const referenceCode="DZ-"+randomBytes(3).toString("hex").toUpperCase();
    const {data:enquiry,error}=await db.from("enquiries").insert({...validation.value,reference_code:referenceCode}).select("id,reference_code,full_name,email,enquiry_type").single();
    if(error||!enquiry){console.error("Dazabeth enquiry insert failed:",error?.message||"No row returned");return NextResponse.json({error:"We could not save your enquiry. Please try again or call the hotel."},{status:500});}
    const taskTitles:{[key:string]:string}={room:"Respond to accommodation enquiry",event:"Respond to event / conference enquiry",dining:"Respond to dining enquiry",general:"Respond to guest enquiry"};
    const {error:taskError}=await db.from("follow_ups").insert({enquiry_id:enquiry.id,title:taskTitles[validation.value.enquiry_type],notes:"Reference "+referenceCode+". Contact "+enquiry.full_name+" at "+validation.value.phone+".",priority:validation.value.enquiry_type==="event"?"high":"normal",status:"open"});
    if(taskError)console.error("Dazabeth follow-up insert failed:",taskError.message);
    await db.from("activity_logs").insert({actor_type:"system",action:"enquiry_received",entity_type:"enquiry",entity_id:enquiry.id,metadata:{reference_code:referenceCode,enquiry_type:enquiry.enquiry_type,source:"website"}});
    const recipient=process.env.DASHBOARD_NOTIFICATION_EMAIL,apiKey=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL;
    let notificationStatus:"sent"|"skipped"|"failed"="skipped",providerMessageId:string|null=null,errorMessage:string|null=null;
    if(apiKey&&from&&recipient){
      try{
        const emailResponse=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({from,to:[recipient],subject:"New Dazabeth enquiry · "+referenceCode,text:["New guest enquiry: "+referenceCode,"Name: "+validation.value.full_name,"Phone: "+validation.value.phone,"Email: "+validation.value.email,"Type: "+validation.value.enquiry_type,"Arrival/event date: "+(validation.value.check_in||"Not supplied"),"Departure: "+(validation.value.check_out||"Not supplied"),"Guests: "+validation.value.guests,"Preference: "+(validation.value.room_preference||"Not supplied"),"Message: "+(validation.value.message||"Not supplied")].join("\n")})});
        const result=await emailResponse.json() as {id?:string;message?:string};
        if(emailResponse.ok){notificationStatus="sent";providerMessageId=result.id||null;}else{notificationStatus="failed";errorMessage=result.message||"Email provider returned an error.";}
      }catch(err){notificationStatus="failed";errorMessage=err instanceof Error?err.message.slice(0,400):"Email delivery failed.";}
    }
    await db.from("notification_events").insert({enquiry_id:enquiry.id,event_type:"team_notification",recipient:recipient||"not_configured",status:notificationStatus,provider:"resend",provider_message_id:providerMessageId,error_message:errorMessage});
    return NextResponse.json({ok:true,referenceCode},{status:201});
  }catch(err){console.error("Dazabeth enquiry API error:",err instanceof Error?err.message:"Unknown error");return NextResponse.json({error:"We could not process the enquiry. Please call the hotel."},{status:500});}
}