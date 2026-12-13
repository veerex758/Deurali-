import {requireAdminClient} from "@/lib/supabase-admin";
import {requireStaff} from "@/lib/admin";
export const dynamic="force-dynamic";
export default async function ConversationsPage(){
 await requireStaff();const{data,error}=await requireAdminClient().from("conversations").select("id,status,created_at,last_message_at,messages(role,content,created_at)").eq("consent_to_store",true).order("created_at",{ascending:false}).limit(50);
 if(error)throw new Error("Unable to load saved conversations.");
 return <><div className="admin-title"><div><h1>AI conversations</h1><p>Only chats visitors explicitly agreed to save are shown here.</p></div></div>{data?.length?data.map(chat=><section className="admin-panel" key={chat.id}><h2>Conversation · {new Date(chat.created_at).toLocaleString("en-NG")}</h2><p>Status: {chat.status} · Last activity: {chat.last_message_at?new Date(chat.last_message_at).toLocaleString("en-NG"):"—"}</p>{(Array.isArray(chat.messages)?chat.messages:[]).map((message:{role:string;content:string;created_at:string},i)=><div key={i} style={{padding:"10px 0",borderTop:"1px solid #eceae3"}}><b style={{fontSize:9,textTransform:"uppercase",color:"#8c744c"}}>{message.role}</b><p style={{margin:"4px 0",whiteSpace:"pre-wrap"}}>{message.content}</p></div>)}</section>):<section className="admin-panel"><p>No consented AI conversations have been saved.</p></section>}</>;
}