"use client";
import {useState,type FormEvent} from "react";
type Message={role:"user"|"assistant";content:string};
export default function AssistantWidget(){
 const[open,setOpen]=useState(false),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[saveChat,setSaveChat]=useState(false);
 const[conversationId,setConversationId]=useState<string|null>(null),[conversationToken,setConversationToken]=useState<string|null>(null);
 const[messages,setMessages]=useState<Message[]>([{role:"assistant",content:"Welcome to Dazabeth Hotels. I can help you prepare a room, dining or event enquiry. For live rates and availability, the hotel team must confirm the details."}]);
 async function send(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const question=input.trim();if(!question||busy)return;
  const next=[...messages,{role:"user" as const,content:question}];setMessages(next);setInput("");setBusy(true);
  try{
   const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next.slice(-10),consentToStore:saveChat,conversationId,conversationToken})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||"The assistant is unavailable. Please call the hotel.");
   setMessages([...next,{role:"assistant",content:result.answer}]);if(result.conversationId)setConversationId(result.conversationId);if(result.conversationToken)setConversationToken(result.conversationToken);
  }catch(err){setMessages([...next,{role:"assistant",content:err instanceof Error?err.message:"Please call the hotel for assistance."}]);}
  finally{setBusy(false);}
 }
 return <>{!open&&<button className="assistant-launcher" onClick={()=>setOpen(true)} aria-label="Open Dazabeth guest assistant"><span>✦</span><span>Ask our guest assistant</span></button>}
 {open&&<section className="assistant-panel" aria-label="Dazabeth guest assistant"><div className="assistant-head"><div><strong>Guest assistant</strong><small>Dazabeth Hotels · Here to help</small></div><button onClick={()=>setOpen(false)} aria-label="Close assistant">×</button></div>
 <div className="assistant-messages" aria-live="polite">{messages.map((m,i)=><div className={"assistant-bubble "+m.role} key={i}>{m.content}</div>)}{busy&&<div className="assistant-bubble assistant">Thinking…</div>}</div>
 <label className="assistant-consent"><input type="checkbox" checked={saveChat} onChange={e=>setSaveChat(e.target.checked)}/><span>Save this conversation so the hotel team can review it. I understand it may be used to respond to my enquiry.</span></label>
 <form className="assistant-entry" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about your visit…" maxLength={1000} aria-label="Your message"/><button type="submit" disabled={busy||!input.trim()}>Send</button></form></section>}</>;
}