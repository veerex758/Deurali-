import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";

export default async function AdminOverviewPage() {
  const { supabase, profile } = await requireStaff();
  const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString();
  const [
    allLeads, newLeads, qualified, flights, holidays, followUps, conversations,
    escalated, failedNotifications, recentLeads, recentActivity, lastSevenDays
  ] = await Promise.all([
    supabase.from("leads").select("id",{count:"exact",head:true}),
    supabase.from("leads").select("id",{count:"exact",head:true}).eq("status","new"),
    supabase.from("leads").select("id",{count:"exact",head:true}).gte("qualification_score",65),
    supabase.from("leads").select("id",{count:"exact",head:true}).eq("enquiry_type","flight"),
    supabase.from("leads").select("id",{count:"exact",head:true}).eq("enquiry_type","holiday"),
    supabase.from("follow_ups").select("id",{count:"exact",head:true}).in("status",["open","in_progress"]),
    supabase.from("conversations").select("id",{count:"exact",head:true}),
    supabase.from("conversations").select("id",{count:"exact",head:true}).eq("status","escalated"),
    supabase.from("notification_events").select("id",{count:"exact",head:true}).eq("status","failed"),
    supabase.from("leads").select("id,reference_code,full_name,enquiry_type,status,qualification_score,created_at").order("created_at",{ascending:false}).limit(7),
    supabase.from("activity_logs").select("id,actor_type,action,entity_type,created_at").order("created_at",{ascending:false}).limit(6),
    supabase.from("leads").select("created_at").gte("created_at",sevenDaysAgo).order("created_at")
  ]);
  const dayKeys = Array.from({length:7},(_,i)=>{
    const date=new Date(); date.setDate(date.getDate()-6+i);
    return date.toISOString().slice(0,10);
  });
  const dayCounts=dayKeys.map(key=>(lastSevenDays.data??[]).filter(row=>row.created_at.slice(0,10)===key).length);
  const maxDay=Math.max(1,...dayCounts);
  const formatDate=(value:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium"}).format(new Date(value));

  return <div className="admin-content">
    <div className="admin-heading">
      <div><span className="eyebrow"><i/> DEURALI BUSINESS DESK</span><h1>Good day{profile.full_name?" "+profile.full_name.split(" ")[0]:""}.</h1><p>Customer enquiries, team workload and automation performance in one place.</p></div>
      <Link className="button button-dark" href="/admin/leads">Manage leads <span>↗</span></Link>
    </div>
    <div className="admin-stat-grid admin-stat-grid-wide">
      <Link href="/admin/leads"><span>Total leads</span><strong>{allLeads.count??"—"}</strong><small>All recorded enquiries</small></Link>
      <Link href="/admin/qualified"><span>Qualified</span><strong>{qualified.count??"—"}</strong><small>Score 65 or above</small></Link>
      <Link href="/admin/leads?status=new"><span>New leads</span><strong>{newLeads.count??"—"}</strong><small>Awaiting first review</small></Link>
      <Link href="/admin/flights"><span>Flight enquiries</span><strong>{flights.count??"—"}</strong><small>Flight requests</small></Link>
      <Link href="/admin/holidays"><span>Holiday enquiries</span><strong>{holidays.count??"—"}</strong><small>Travel preferences</small></Link>
      <Link href="/admin/follow-ups"><span>Open follow-ups</span><strong>{followUps.count??"—"}</strong><small>Staff tasks outstanding</small></Link>
    </div>
    <div className="admin-dashboard-grid">
      <section className="admin-panel admin-chart-panel">
        <div className="admin-panel-heading"><div><span className="eyebrow"><i/> ENQUIRY MOMENTUM</span><h2>Last 7 days</h2></div><span className="admin-result-count">{lastSevenDays.data?.length??0} leads</span></div>
        <div className="admin-bar-chart" aria-label="Lead volume by day">{dayKeys.map((key,i)=><div className="admin-bar-column" key={key}>
          <span>{dayCounts[i]}</span><div><i style={{height:((dayCounts[i]/maxDay)*100)+"%"}}/></div><small>{new Intl.DateTimeFormat("en-GB",{weekday:"short"}).format(new Date(key+"T12:00:00"))}</small>
        </div>)}</div>
      </section>
      <section className="admin-panel admin-automation-panel">
        <div className="admin-panel-heading"><div><span className="eyebrow"><i/> WORK QUEUE</span><h2>Needs attention</h2></div></div>
        <Link href="/admin/conversations"><span>Escalated AI conversations</span><b>{escalated.count??0} ↗</b></Link>
        <Link href="/admin/conversations"><span>Total AI conversations</span><b>{conversations.count??0} ↗</b></Link>
        <Link href="/admin/activity"><span>Failed email attempts</span><b>{failedNotifications.count??0} ↗</b></Link>
        <Link href="/admin/settings"><span>Routing and email settings</span><b>Manage ↗</b></Link>
      </section>
    </div>
    <section className="admin-panel admin-overview-table">
      <div className="admin-panel-heading"><div><span className="eyebrow"><i/> RECENT ENQUIRIES</span><h2>Latest customer leads</h2></div><Link href="/admin/leads">View all ↗</Link></div>
      {recentLeads.error?<p className="admin-muted">The lead feed could not be loaded. Check the staff role and RLS policies.</p>:recentLeads.data?.length?<div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Reference</th><th>Customer</th><th>Type</th><th>Score</th><th>Status</th><th>Received</th></tr></thead>
        <tbody>{recentLeads.data.map(lead=><tr key={lead.id}><td><b>{lead.reference_code}</b></td><td>{lead.full_name}</td><td className="admin-type">{lead.enquiry_type}</td><td>{lead.qualification_score}/100</td><td><span className={"admin-status status-"+lead.status}>{lead.status.replaceAll("_"," ")}</span></td><td>{formatDate(lead.created_at)}</td></tr>)}</tbody>
      </table></div>:<p className="admin-empty">No enquiries have been received yet. New website and assistant enquiries will appear here.</p>}
    </section>
    <section className="admin-panel admin-recent-activity">
      <div className="admin-panel-heading"><div><span className="eyebrow"><i/> AUDIT TRAIL</span><h2>Recent activity</h2></div><Link href="/admin/activity">Full history ↗</Link></div>
      {recentActivity.data?.length?<div className="admin-activity-strip">{recentActivity.data.map(event=><div key={event.id}><b>{event.action.replaceAll("."," · ").replaceAll("_"," ")}</b><span>{event.actor_type} · {formatDate(event.created_at)}</span></div>)}</div>:<p className="admin-empty">Staff and automation events will appear here.</p>}
    </section>
    <p className="admin-preview-note">This is an enquiry and customer-management workspace, not a live airline booking or holiday inventory system. Confirm availability, pricing and all arrangements with the relevant suppliers.</p>
  </div>;
}
