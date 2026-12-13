import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
let cached: SupabaseClient | null = null;
export function getAdminClient(): SupabaseClient | null {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return null;
  if(!cached) cached=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  return cached;
}
export function requireAdminClient(): SupabaseClient {
  const client=getAdminClient();
  if(!client) throw new Error("Dazabeth database is not configured.");
  return client;
}