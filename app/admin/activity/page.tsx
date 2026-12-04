import {requireStaff} from "@/lib/admin-auth";
export default async function ActivityPage() {
  const {supabase}=await requireStaff();
  const {data,error}=await supabase.from("activity_logs").select("id,actor_type,action,entity_type,entity_id,metadata,created_at,actor:profiles(full_name,email)").order("created_at",{ascending:false}).limit(250);
  const format=(v:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short"}).format(new Date(v));
  return <div className="admin-content">
    <div className="admin-heading"><div><span className="eyebrow"><i/> AUDIT TRAIL</span><h1>Activity history</h1><p>Staff actions, assistant handoffs, lead routing and email automation results.</p></div><span className="admin-result-count">{data?.length??0} events</span></div>
    <section className="admin-panel">{error?<p className="admin-muted">Activity history could not be loaded.</p>:data?.length?<div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Record</th><th>Details</th></tr></thead>
      <tbody>{data.map(event=>{const actor=Array.isArray(event.actor)?event.actor[0]:event.actor;const meta=event.metadata&&typeof event.metadata==="object"?Object.entries(event.metadata as Record<string,unknown>).filter(([key])=>!/email|phone|recipient/i.test(key)).map(([key,value])=>key.replaceAll("_"," ")+": "+String(value)).slice(0,3).join(" · "):"";return <tr key={event.id}>
        <td>{format(event.created_at)}</td><td><b>{actor?.full_name||event.actor_type}</b><small>{actor?.email||"System event"}</small></td>
        <td>{event.action.replaceAll("."," · ").replaceAll("_"," ")}</td><td>{event.entity_type||"—"}<small>{event.entity_id||""}</small></td><td>{meta||"—"}</td>
      </tr>})}</tbody>
    </table></div>:<p className="admin-empty">The activity trail is empty. Staff actions and automation results will appear here.</p>}</section>
    <p className="admin-preview-note">Customer contact values are omitted from this view. This is an operational activity trail, not an immutable compliance log.</p>
  </div>;
}
