import "server-only";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase-server";
import { requireAdminClient } from "@/lib/supabase-admin";
export type StaffProfile={id:string;email:string;full_name:string|null;role:"admin"|"staff";is_active:boolean};
export async function requireStaff():Promise<StaffProfile>{
  const supabase=await getServerSupabase();
  if(!supabase) redirect("/login?setup=1");
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:profile,error}=await requireAdminClient().from("profiles").select("id,email,full_name,role,is_active").eq("id",user.id).maybeSingle();
  if(error||!profile||!profile.is_active||!["admin","staff"].includes(profile.role)) redirect("/login?pending=1");
  return profile as StaffProfile;
}
export async function requireAdministrator():Promise<StaffProfile>{
  const profile=await requireStaff();
  if(profile.role!=="admin") redirect("/admin");
  return profile;
}