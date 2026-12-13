"use client";
import {useState,type FormEvent} from "react";
import {createBrowserClient} from "@supabase/ssr";
export default function LoginForm(){
 const[email,setEmail]=useState(""),[password,setPassword]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setStatus("");const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key){setStatus("Staff access is not configured yet. Ask the project administrator to finish setup.");setBusy(false);return;}
  try{const supabase=createBrowserClient(url,key);const{error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;window.location.assign("/admin");}
  catch(err){setStatus(err instanceof Error?err.message:"Unable to sign in.");setBusy(false);}
 }
 return <div className="login-card"><span className="eyebrow"><i/> PRIVATE STAFF PORTAL</span><h1>Welcome back.</h1><p>Sign in with an approved Dazabeth Hotels staff account.</p><form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="submit" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button></form>{status&&<p className="form-status error" role="status">{status}</p>}</div>;
}