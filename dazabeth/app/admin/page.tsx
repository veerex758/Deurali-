import {getServerSupabase} from "@/lib/supabase-server";
import {requireStaff} from "@/lib/admin";
import Link from "next/link";
export const dynamic="force-dynamic";
export default async function AdminOverview(){
 await requireStaff();const db=await getServerSupabase();if(!db)throw new Error("Dazabeth database is not configured.");
 const[all,newOnes,openTasks,chats,recent]=await Promise.all([
  db.from("enquiries").select("id",{count:"exact",head:true}),
  db.from("enquiries").select("id",{count:"exact",head:true}).eq("status","new"),
  db.from("follow_ups").select("id",{count:"exact",head:true}).in("status",["open","in_progress"]),
  db.from("conversations").select("id",{count:"exact",head:true}),
  db.from("enquiries").select("id,reference_code,full_name,email,phone,enquiry_type,status,created_at").order("created_at",{ascending:false}).limit(8)
 ]);
 return <><div className="admin-title"><div><h1>Overview</h1><p>Guest enquiries and hotel activity at a glance.</p></div><Link className="button button-dark" href="/admin/enquiries">Review enquiries ↗</Link></div>
 <div className="admin-kpis"><div className="admin-kpi"><small>Total enquiries</small><strong>{all.count??0}</strong></div><div className="admin-kpi"><small>New enquiries</small><strong>{newOnes.count??0}</strong></div><div className="admin-kpi"><small>Open follow-ups</small><strong>{openTasks.count??0}</strong></div><div className="admin-kpi"><small>Saved AI chats</small><strong>{chats.count??0}</strong></div></div>
 <section className="admin-panel"><h2>Latest guest enquiries</h2>{recent.data?.length?<table className="admin-table"><thead><tr><th>Reference / guest</th><th>Type</th><th>Status</th><th>Received</th></tr></thead><tbody>{recent.data.map(row=><tr key={row.id}><td><b>{row.reference_code}</b><br/>{row.full_name}<br/><span style={{color:"#7b837b"}}>{row.email}</span></td><td>{row.enquiry_type}</td><td>{row.status}</td><td>{new Date(row.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</td></tr>)}</tbody></table>:<p>No enquiries have been received yet.</p>}</section>
 <section className="admin-panel"><h2>Management shortcuts</h2><p><Link href="/admin/enquiries">Guest enquiries</Link> · <Link href="/admin/follow-ups">Follow-up tasks</Link> · <Link href="/admin/conversations">Consented AI conversations</Link></p></section></>;
}