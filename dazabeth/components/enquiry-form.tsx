"use client";
import {useState,type FormEvent} from "react";
type EnquiryType="room"|"event"|"dining"|"general";
export default function EnquiryForm({initialType="room"}:{initialType?:EnquiryType}){
 const[type,setType]=useState<EnquiryType>(initialType),[status,setStatus]=useState(""),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const formElement=event.currentTarget;setBusy(true);setStatus("");setError(false);
  const form=new FormData(formElement);const payload=Object.fromEntries(form.entries());payload.enquiry_type=type;
  try{
   const response=await fetch("/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const result=await response.json();if(!response.ok)throw new Error(result.error||"We could not submit your enquiry. Please call the hotel.");
   setStatus("Thank you. Your enquiry reference is "+result.referenceCode+". The hotel team will review your request. This is not a confirmed booking.");
   formElement.reset();setType("room");
  }catch(err){setError(true);setStatus(err instanceof Error?err.message:"Something went wrong. Please try again.");}
  finally{setBusy(false);}
 }
 return <div className="form-card"><form onSubmit={submit}><div className="form-grid">
 <div className="form-field"><label htmlFor="full_name">Your name</label><input id="full_name" name="full_name" autoComplete="name" required maxLength={120} placeholder="Full name"/></div>
 <div className="form-field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" autoComplete="tel" required maxLength={30} placeholder="+234..."/></div>
 <div className="form-field form-field-wide"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></div>
 <div className="form-field form-field-wide"><label htmlFor="enquiry_type">What is this about?</label><select id="enquiry_type" value={type} onChange={e=>setType(e.target.value as EnquiryType)}><option value="room">Accommodation / room enquiry</option><option value="event">Event / conference enquiry</option><option value="dining">Dining / bar enquiry</option><option value="general">General question</option></select></div>
 <div className="form-field"><label htmlFor="check_in">Preferred arrival / event date</label><input id="check_in" name="check_in" type="date"/></div>
 <div className="form-field"><label htmlFor="check_out">Departure date (if relevant)</label><input id="check_out" name="check_out" type="date"/></div>
 <div className="form-field"><label htmlFor="guests">Number of guests</label><input id="guests" name="guests" type="number" min="1" max="50" defaultValue="1"/></div>
 <div className="form-field"><label htmlFor="room_preference">Room / setup preference</label><input id="room_preference" name="room_preference" maxLength={120} placeholder="Optional"/></div>
 <div className="form-field form-field-wide"><label htmlFor="message">Anything else we should know?</label><textarea id="message" name="message" maxLength={2000} placeholder="Tell us about your plans, questions or requirements."/></div>
 <div className="form-field" aria-hidden="true" style={{position:"absolute",left:"-10000px",width:"1px",height:"1px",overflow:"hidden"}}><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div>
 </div><label className="consent-row"><input name="consent_to_contact" type="checkbox" value="true" required/><span>I agree that Dazabeth Hotels may use these details to respond to this enquiry.</span></label>
 <button className="button button-dark" type="submit" disabled={busy}>{busy?"Sending enquiry…":"Send enquiry"} <span>↗</span></button>
 {status&&<p className={"form-status"+(error?" error":"")} role="status">{status}</p>}<p className="form-help">Your request will be handled as an enquiry only. Do not submit card details, passwords or other sensitive information.</p></form></div>;
}