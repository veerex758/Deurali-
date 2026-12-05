import Link from "next/link";
import {notFound} from "next/navigation";
import {requireStaff} from "@/lib/admin-auth";
import {updateConversationStatus} from "../actions";

const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function ConversationDetailPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!uuidPattern.test(id)) notFound();

  const {supabase}=await requireStaff();

  // Fetch the conversation independently. An optional lead relationship must
  // never make an otherwise valid conversation look like a missing page.
  const {data:conversation,error:conversationError}=await supabase
    .from("conversations")
    .select("id,status,channel,created_at,last_message_at,lead_id")
    .eq("id",id)
    .maybeSingle();

  if(conversationError) {
    console.error("[admin/conversations/detail] Failed to load conversation", {
      conversationId:id,
      code:conversationError.code,
      message:conversationError.message,
      hint:conversationError.hint,
    });
    return <div className="admin-content">
      <div className="admin-heading"><div><span className="eyebrow"><i/> AI CONVERSATION</span><h1>Transcript unavailable</h1><p>We found a problem loading this conversation.</p></div><Link href="/admin/conversations" className="admin-back-link">← All conversations</Link></div>
      <section className="admin-panel"><p className="admin-muted">The conversation could not be loaded. Please return to AI chats and try again.</p></section>
    </div>;
  }

  if(!conversation) notFound();

  const [{data:lead,error:leadError},{data:messages,error:messagesError}]=await Promise.all([
    conversation.lead_id
      ? supabase.from("leads").select("reference_code,full_name,email,phone").eq("id",conversation.lead_id).maybeSingle()
      : Promise.resolve({data:null,error:null}),
    supabase.from("messages").select("id,role,content,created_at,tool_name").eq("conversation_id",id).order("created_at")
  ]);

  if(leadError) {
    console.error("[admin/conversations/detail] Failed to load linked lead", {
      conversationId:id,
      code:leadError.code,
      message:leadError.message,
    });
  }
  if(messagesError) {
    console.error("[admin/conversations/detail] Failed to load transcript messages", {
      conversationId:id,
      code:messagesError.code,
      message:messagesError.message,
    });
  }

  const format=(v:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"}).format(new Date(v));

  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> AI CONVERSATION</span><h1>{lead?.full_name||"Visitor transcript"}</h1><p>{lead?.reference_code||"No linked lead"} · Started {format(conversation.created_at)}</p></div><Link href="/admin/conversations" className="admin-back-link">← All conversations</Link></div>
    <section className="admin-conversation-meta">
      <span className={"admin-status status-"+conversation.status}>{conversation.status}</span><span>{conversation.channel}</span>
      {lead?.email?<a href={"mailto:"+lead.email}>{lead.email}</a>:null}{lead?.phone?<a href={"tel:"+lead.phone}>{lead.phone}</a>:null}
      <form action={updateConversationStatus}><input type="hidden" name="id" value={id}/><select name="status" defaultValue={conversation.status==="escalated"?"active":conversation.status} aria-label="Conversation status"><option value="active">Active</option><option value="resolved">Resolved</option><option value="archived">Archived</option></select><button type="submit">Update status</button></form>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow"><i/> MESSAGE HISTORY</span><h2>Transcript</h2></div><span>{messages?.length??0} messages</span></div>
      {messagesError?<p className="admin-muted">The transcript messages could not be loaded. Please try again later.</p>:messages?.length?<div className="admin-transcript">{messages.map(message=><article className={"admin-transcript-message role-"+message.role} key={message.id}>
        <div><b>{message.role==="assistant"?"Deurali assistant":message.role==="user"?"Visitor":message.role}</b><time>{format(message.created_at)}</time></div><p>{message.content}</p>{message.tool_name?<small>Tool: {message.tool_name}</small>:null}
      </article>)}</div>:<p className="admin-empty">No messages have been recorded.</p>}
    </section>
    <p className="admin-preview-note">Resolve or archive a conversation only after it has been handled. This does not mark any booking as confirmed.</p>
  </div>;
}
