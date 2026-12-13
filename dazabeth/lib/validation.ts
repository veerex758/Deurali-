const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern=/^[+()\d\s.-]{7,30}$/;
export function cleanText(value:unknown,max=2000):string{return typeof value==="string"?value.trim().slice(0,max):"";}
export function validateEnquiry(input:Record<string,unknown>){
  const fullName=cleanText(input.full_name,120),email=cleanText(input.email,254).toLowerCase(),phone=cleanText(input.phone,30),type=cleanText(input.enquiry_type,20);
  const checkIn=cleanText(input.check_in,10)||null,checkOut=cleanText(input.check_out,10)||null;
  const guestsRaw=Number(input.guests??1),guests=Number.isInteger(guestsRaw)&&guestsRaw>=1&&guestsRaw<=50?guestsRaw:1;
  if(fullName.length<2)return{error:"Please enter your name."} as const;
  if(!emailPattern.test(email))return{error:"Please enter a valid email address."} as const;
  if(!phonePattern.test(phone))return{error:"Please enter a valid phone number."} as const;
  if(!["room","event","dining","general"].includes(type))return{error:"Please choose a valid enquiry type."} as const;
  if(checkIn&&!/^\d{4}-\d{2}-\d{2}$/.test(checkIn))return{error:"Please check your preferred date."} as const;
  if(checkOut&&!/^\d{4}-\d{2}-\d{2}$/.test(checkOut))return{error:"Please check your departure date."} as const;
  if(checkIn&&checkOut&&checkOut<checkIn)return{error:"Departure date must be after arrival date."} as const;
  if(input.consent_to_contact!==true&&input.consent_to_contact!=="true"&&input.consent_to_contact!=="on")return{error:"Please confirm that the hotel may contact you about this enquiry."} as const;
  return{value:{full_name:fullName,email,phone,enquiry_type:type,check_in:checkIn,check_out:checkOut,guests,room_preference:cleanText(input.room_preference,120)||null,message:cleanText(input.message,2000)||null,consent_to_contact:true,consent_recorded_at:new Date().toISOString(),source:"website",status:"new"}} as const;
}