import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";

const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export default async function CustomerDetailPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params; if(!uuidPattern.test(id)) notFound();
  const {supabase}=await requireStaff();
  const {data:selected}=await supabase.from("leads").select("id,full_name,email,phone").eq("id",id).maybeSingle();
  if(!selected) notFound();
  const {data:leads}=await supabase.from("leads").select("id,reference_code,enquiry_type,origin,destination,departure_date,holiday_destination,travel_window,message,status,qualification_score,created_at,conversation_id").eq("email",selected.email).order("created_at",{ascending:false});
  const ids=(leads??[]).map(row=>row.id);
  const {data:followUps}=ids.length?await supabase.from("follow_ups").select("id,title,status,priority,due_at,created_at,lead_id").in("lead_id",ids).order("created_at",{ascending:false}):{data:[]};
  const date=(v:string|null)=>v?new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"}).format(new Date(v)):"Not set";
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> CUSTOMER PROFILE</span><h1>{selected.full_name}</h1><p>Customer contact and enquiry history.</p></div><Link href="/admin/customers" className="admin-back-link">← Customer directory</Link></div>
    <section className="admin-customer-card">
      <div><span>EMAIL</span><a href={"mailto:"+selected.email}>{selected.email}</a></div>
      <div><span>PHONE</span><a href={"tel:"+selected.phone}>{selected.phone}</a></div>
      <div><span>ENQUIRIES</span><strong>{leads?.length??0}</strong></div>
      <div><span>LAST ENQUIRY</span><strong>{leads?.[0]?date(leads[0].created_at):"—"}</strong></div>
    </section>
    <div className="admin-section-heading"><h2>Enquiry history</h2><span>{leads?.length??0} records</span></div>
    <section className="admin-panel">{leads?.length?<div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>Reference</th><th>Type / details</th><th>Status</th><th>Score</th><th>Received</th><th>Chat</th></tr></thead>
      <tbody>{leads.map(lead=><tr key={lead.id}>
        <td><b>{lead.reference_code}</b></td><td><span className="admin-type">{lead.enquiry_type}</span><small>{lead.enquiry_type==="flight"?(lead.origin||"—")+" → "+(lead.destination||"—"):lead.holiday_destination||lead.message||"Details pending"}</small></td>
        <td><span className={"admin-status status-"+lead.status}>{lead.status.replaceAll("_"," ")}</span></td><td>{lead.qualification_score}/100</td><td>{date(lead.created_at)}</td>
        <td>{lead.conversation_id?<Link href={"/admin/conversations/"+lead.conversation_id}>Open ↗</Link>:"—"}</td>
      </tr>)}</tbody>
    </table></div>:<p className="admin-empty">No enquiry history is available.</p>}</section>
    <div className="admin-section-heading"><h2>Follow-up history</h2><span>{followUps?.length??0} tasks</span></div>
    <section className="admin-panel">{followUps?.length?<div className="admin-followups">{followUps.map(task=><article className="admin-followup" key={task.id}>
      <div className="admin-followup-top"><span className={"admin-status status-"+task.status}>{task.status.replaceAll("_"," ")}</span><span className={"admin-priority priority-"+task.priority}>{task.priority}</span></div>
      <h2>{task.title}</h2><p>Due: {date(task.due_at)} · Created: {date(task.created_at)}</p>
    </article>)}</div>:<p className="admin-empty">No follow-up tasks are linked to this customer.</p>}</section>
    <p className="admin-preview-note">This profile is derived from enquiry records and is restricted to authorised Deurali staff.</p>
  </div>;
}
