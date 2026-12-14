import {getServerSupabase} from "@/lib/supabase-server";
import {requireAdministrator} from "@/lib/admin";
export const dynamic="force-dynamic";
export default async function ActivityPage(){
 await requireAdministrator();const db=await getServerSupabase();if(!db)throw new Error("Dazabeth database is not configured.");const{data,error}=await db.from("activity_logs").select("id,actor_type,action,entity_type,metadata,created_at").order("created_at",{ascending:false}).limit(100);
 if(error)throw new Error("Unable to load activity history.");
 return <><div className="admin-title"><div><h1>Activity history</h1><p>Audit trail of enquiry and team actions.</p></div></div><section className="admin-panel"><table className="admin-table"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Details</th></tr></thead><tbody>{data?.map(row=><tr key={row.id}><td>{new Date(row.created_at).toLocaleString("en-NG")}</td><td>{row.actor_type}</td><td>{row.action}</td><td>{row.entity_type||"—"}<br/>{JSON.stringify(row.metadata)}</td></tr>)}</tbody></table></section></>;
}