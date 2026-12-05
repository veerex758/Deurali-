import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function ConversationsPage() {
  const {supabase}=await requireStaff();
  const {data,error}=await supabase
    .from("conversations")
    .select("id,status,channel,last_message_at,created_at,lead:leads!conversations_lead_id_fkey(reference_code,full_name,email,enquiry_type)")
    .order("last_message_at",{ascending:false})
    .limit(200);

  if (error) {
    console.error("[admin/conversations] Failed to load conversations", {
      code: error.code,
      message: error.message,
      hint: error.hint,
      details: error.details,
    });
  }

  const format=(v:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"}).format(new Date(v));
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> AI ASSISTANT</span><h1>Conversations</h1><p>Review chat history, linked enquiries and escalations from the website assistant.</p></div><span className="admin-result-count">{data?.length??0} conversations</span></div>
    <section className="admin-panel">{error?<p className="admin-muted">Conversations could not be loaded. Please try again later.</p>:data?.length?<div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>Customer / enquiry</th><th>Channel</th><th>Status</th><th>Last message</th><th>Transcript</th></tr></thead>
      <tbody>{data.map(item=>{const lead=Array.isArray(item.lead)?item.lead[0]:item.lead;return <tr key={item.id}>
        <td><b>{lead?.full_name||"Visitor conversation"}</b><small>{lead?.reference_code||"No enquiry saved"}{lead?.email?" · "+lead.email:""}</small></td>
        <td>{item.channel}</td><td><span className={"admin-status status-"+item.status}>{item.status}</span></td>
        <td>{format(item.last_message_at)}</td><td><Link className="admin-row-link" href={"/admin/conversations/"+item.id}>Open transcript ↗</Link></td>
      </tr>})}</tbody>
    </table></div>:<p className="admin-empty">Assistant conversations will appear here when visitors start a chat.</p>}</section>
    <p className="admin-preview-note">Transcripts can contain personal information. Keep access to authorised staff and do not copy sensitive details into external tools.</p>
  </div>;
}
