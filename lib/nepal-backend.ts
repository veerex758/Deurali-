const SUPABASE_URL = process.env.NEPAL_SUPABASE_URL || process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEPAL_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export class NepalBackendError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
    this.name = "NepalBackendError";
  }
}

function config() {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new NepalBackendError("The Nepal enquiry database is not configured.", 503);
  return { url: SUPABASE_URL.replace(/\/$/, ""), key: SUPABASE_KEY };
}
function headers(key: string) {
  return { apikey: key, Authorization: "Bearer " + key, Accept: "application/json", "Content-Type": "application/json" };
}
export type NepalKnowledgeRow = {
  knowledge_kind: string;
  title: string;
  content: string;
  verification_status: string;
  source_label: string | null;
};
export async function getNepalKnowledge(): Promise<NepalKnowledgeRow[]> {
  const { url, key } = config();
  const resource = "nepal_knowledge?select=knowledge_kind,title,content,verification_status,source_label&is_published=eq.true&order=knowledge_kind.asc,title.asc";
  const response = await fetch(url + "/rest/v1/" + resource, {
    method: "GET", cache: "no-store", headers: headers(key), signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new NepalBackendError("Published Nepal business information is temporarily unavailable.", response.status);
  return await response.json() as NepalKnowledgeRow[];
}
export async function submitNepalEnquiry(enquiry: Record<string, unknown>) {
  const { url, key } = config();
  const secret = process.env.NEPAL_AGENT_SECRET || process.env.DEURALI_AGENT_SECRET;
  if (!secret) throw new NepalBackendError("The Nepal enquiry service is not configured.", 503);
  const response = await fetch(url + "/rest/v1/rpc/submit_nepal_website_enquiry", {
    method: "POST", cache: "no-store", headers: headers(key),
    body: JSON.stringify({ p_agent_secret: secret, p_enquiry: enquiry }),
    signal: AbortSignal.timeout(12000),
  });
  const body = await response.text();
  if (!response.ok) throw new NepalBackendError("The Nepal enquiry inbox could not save this request.", response.status >= 500 ? 502 : response.status);
  try { return body ? JSON.parse(body) as { ok?: boolean; enquiry_id?: string; reference_code?: string; error?: string } : null; }
  catch { throw new NepalBackendError("The Nepal enquiry inbox returned an unreadable response."); }
}