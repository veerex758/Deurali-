import {NextRequest,NextResponse} from "next/server";
import {getPublicServerClient} from "@/lib/supabase-public";
import {validateEnquiry} from "@/lib/validation";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 try{
  const input=await request.json() as Record<string,unknown>;
  if(typeof input.website==="string"&&input.website.trim())return NextResponse.json({ok:true,referenceCode:"DZ-RECEIVED"});
  const validation=validateEnquiry(input);
  if(!("value" in validation))return NextResponse.json({error:validation.error},{status:400});
  const db=getPublicServerClient();
  if(!db)return NextResponse.json({error:"The enquiry service is being configured. Please call +234 909 000 1001."},{status:503});
  const value=validation.value;
  const{data,error}=await db.rpc("create_guest_enquiry",{
   p_full_name:value.full_name,p_email:value.email,p_phone:value.phone,p_enquiry_type:value.enquiry_type,
   p_check_in:value.check_in,p_check_out:value.check_out,p_guests:value.guests,
   p_room_preference:value.room_preference,p_message:value.message,p_consent_to_contact:value.consent_to_contact
  });
  const enquiry=Array.isArray(data)?data[0]:data;
  if(error||!enquiry?.enquiry_id||!enquiry?.reference_code){
   console.error("Dazabeth enquiry RPC failed:",error?.message||"No row returned");
   return NextResponse.json({error:"We could not save your enquiry. Please try again or call the hotel."},{status:500});
  }
  const recipient=process.env.DASHBOARD_NOTIFICATION_EMAIL,apiKey=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL;
  let notificationStatus:"sent"|"skipped"|"failed"="skipped";
  if(apiKey&&from&&recipient){
   try{
    const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},
     body:JSON.stringify({from,to:[recipient],subject:"New Dazabeth enquiry · "+enquiry.reference_code,
      text:["New guest enquiry: "+enquiry.reference_code,"Name: "+value.full_name,"Phone: "+value.phone,
       "Email: "+value.email,"Type: "+value.enquiry_type,"Arrival/event date: "+(value.check_in||"Not supplied"),
       "Departure: "+(value.check_out||"Not supplied"),"Guests: "+value.guests,
       "Preference: "+(value.room_preference||"Not supplied"),"Message: "+(value.message||"Not supplied")].join("\n")})});
    notificationStatus=response.ok?"sent":"failed";
    if(!response.ok)console.error("Dazabeth email notification failed:",response.status);
   }catch(err){notificationStatus="failed";console.error("Dazabeth email notification failed:",err instanceof Error?err.message:"Unknown error");}
  }
  return NextResponse.json({ok:true,referenceCode:enquiry.reference_code,notificationStatus},{status:201});
 }catch(err){
  console.error("Dazabeth enquiry API error:",err instanceof Error?err.message:"Unknown error");
  return NextResponse.json({error:"We could not process the enquiry. Please call the hotel."},{status:500});
 }
}
