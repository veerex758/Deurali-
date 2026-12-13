"use client";
import {createBrowserClient} from "@supabase/ssr";
export default function SignOutButton(){
 async function signOut(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(url&&key){const supabase=createBrowserClient(url,key);await supabase.auth.signOut();}window.location.assign("/");}
 return <button type="button" onClick={signOut} style={{marginTop:18,border:"1px solid rgba(255,255,255,.25)",background:"transparent",color:"white",padding:"9px 11px",fontSize:10,cursor:"pointer"}}>Sign out</button>;
}