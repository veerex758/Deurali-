const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern=/^[+()\d\s.-]{7,30}$/;
export function cleanText(value:unknown,max=2000):string{
 return typeof value==="string"?value.trim().slice(0,max):"";
}
export type EnquiryData={
 full_name:string;email:string;phone:string;
 enquiry_type:"room"|"event"|"dining"|"general";
 check_in:string|null;check_out:string|null;guests:number;
 room_preference:string|null;message:string|null;
 consent_to_contact:true;consent_recorded_at:string;source:"website";status:"new";
};
export type EnquiryValidation={ok:false;error:string}|{ok:true;value:EnquiryData};
export function validateEnquiry(input:Record<string,unknown>):EnquiryValidation{
 const fullName=cleanText(input.full_name,120),email=cleanText(input.email,254).toLowerCase();
 const phone=cleanText(input.phone,30),type=cleanText(input.enquiry_type,20);
 const checkIn=cleanText(input.check_in,10)||null,checkOut=cleanText(input.check_out,10)||null;
 const guestsRaw=Number(input.guests??1),guests=Number.isInteger(guestsRaw)&&guestsRaw>=1&&guestsRaw<=50?guestsRaw:1;
 if(fullName.length<2)return{ok:false,error:"Please enter your name."};
 if(!emailPattern.test(email))return{ok:false,error:"Please enter a valid email address."};
 if(!phonePattern.test(phone))return{ok:false,error:"Please enter a valid phone number."};
 if(!["room","event","dining","general"].includes(type))return{ok:false,error:"Please choose a valid enquiry type."};
 if(checkIn&&!/^\d{4}-\d{2}-\d{2}$/.test(checkIn))return{ok:false,error:"Please check your preferred date."};
 if(checkOut&&!/^\d{4}-\d{2}-\d{2}$/.test(checkOut))return{ok:false,error:"Please check your departure date."};
 if(checkIn&&checkOut&&checkOut<checkIn)return{ok:false,error:"Departure date must be after arrival date."};
 if(input.consent_to_contact!==true&&input.consent_to_contact!=="true"&&input.consent_to_contact!=="on")return{ok:false,error:"Please confirm that the hotel may contact you about this enquiry."};
 return{ok:true,value:{full_name:fullName,email,phone,enquiry_type:type as EnquiryData["enquiry_type"],check_in:checkIn,check_out:checkOut,guests,room_preference:cleanText(input.room_preference,120)||null,message:cleanText(input.message,2000)||null,consent_to_contact:true,consent_recorded_at:new Date().toISOString(),source:"website",status:"new"}};
}
