import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireStaff() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,email,full_name,role,is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active || !["staff", "admin"].includes(profile.role)) {
    redirect("/login?reason=not-authorised");
  }

  return { supabase, user, profile };
}


export async function requireAdmin() {
  const context = await requireStaff();
  if (context.profile.role !== "admin") redirect("/admin?reason=admin-required");
  return context;
}
