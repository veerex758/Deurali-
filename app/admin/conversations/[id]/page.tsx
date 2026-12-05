import Link from "next/link";
import {notFound} from "next/navigation";
import {requireStaff} from "@/lib/admin-auth";
import {updateConversationStatus} from "../actions";
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i;
export default async function ConversationDetailPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;if(!uuidPattern.test(id)) notFound();
  const {supabase}=await requireStaff();
  const [{data:conversation},{data:messages,error}]=await Promise.all([
    supabase.from("conversations").select("id,status,channel,created_at,last_message_at,lead:leads!conversations_lead_id_fkey(reference_code,full_name,email,phone)").eq("id",id).maybeSingle(),
    supabase.from("messages").select("id,role,content,created_at,tool_name").eq("conversation_id",id).order("created_at")
  ]);
  if(!conversation) notFound();
  const lead=Array.isArray(conversation.lead)?conversation.lead[0]:conversation.lead;
  const format=(v:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"}).format(new Date(v));
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> AI CONVERSATION</span><h1>{lead?.full_name||"Visitor transcript"}</h1><p>{lead?.reference_code||"No linked lead"} · Started {format(conversation.created_at)}</p></div><Link href="/admin/conversations" className="admin-back-link">← All conversations</Link></div>
    <section className="admin-conversation-meta">
      <span className={"admin-status status-"+conversation.status}>{conversation.status}</span><span>{conversation.channel}</span>
      {lead?.email?<a href={"mailto:"+lead.email}>{lead.email}</a>:null}{lead?.phone?<a href={"tel:"+lead.phone}>{lead.phone}</a>:null}
      <form action={updateConversationStatus}><input type="hidden" name="id" value={id}/><select name="status" defaultValue={conversation.status==="escalated"?"active":conversation.status} aria-label="Conversation status"><option value="active">Active</option><option value="resolved">Resolved</option><option value="archived">Archived</option></select><button type="submit">Update status</button></form>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow"><i/> MESSAGE HISTORY</span><h2>Transcript</h2></div><span>{messages?.length??0} messages</span></div>
      {error?<p className="admin-muted">The transcript could not be loaded.</p>:messages?.length?<div className="admin-transcript">{messages.map(message=><article className={"admin-transcript-message role-"+message.role} key={message.id}>
        <div><b>{message.role==="assistant"?"Deurali assistant":message.role==="user"?"Visitor":message.role}</b><time>{format(message.created_at)}</time></div><p>{message.content}</p>{message.tool_name?<small>Tool: {message.tool_name}</small>:null}
      </article>)}</div>:<p className="admin-empty">No messages have been recorded.</p>}
    </section>
    <p className="admin-preview-note">Resolve or archive a conversation only after it has been handled. This does not mark any booking as confirmed.</p>
  </div>;
}
