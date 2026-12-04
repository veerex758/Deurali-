const SUPABASE_URL = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export class SupabaseRequestError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "SupabaseRequestError";
    this.status = status;
  }
}

function getConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new SupabaseRequestError("The Deurali enquiry database is not configured.", 503);
  }
  return { url: SUPABASE_URL.replace(/\/$/, ""), key: SUPABASE_KEY };
}

export async function supabaseRpc<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  if (!/^[a-z_]+$/.test(name)) throw new Error("Invalid database function name.");
  const { url, key } = getConfig();
  const response = await fetch(\`\${url}/rest/v1/rpc/\${name}\`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: key,
      Authorization: \`Bearer \${key}\`,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(args)
  });
  const body = await response.text();
  if (!response.ok) {
    throw new SupabaseRequestError(
      response.status === 401 || response.status === 403
        ? "The database rejected this request."
        : "The enquiry database could not complete the request.",
      response.status >= 500 ? 502 : response.status
    );
  }
  try {
    return (body ? JSON.parse(body) : null) as T;
  } catch {
    throw new SupabaseRequestError("The database returned an unreadable response.");
  }
}

export async function supabaseGet<T = unknown>(resource: string): Promise<T> {
  if (!/^[a-z_]+(?:\?.*)?$/.test(resource)) throw new Error("Invalid database resource.");
  const { url, key } = getConfig();
  const response = await fetch(\`\${url}/rest/v1/\${resource}\`, {
    method: "GET",
    cache: "no-store",
    headers: { apikey: key, Authorization: \`Bearer \${key}\`, Accept: "application/json" }
  });
  if (!response.ok) throw new SupabaseRequestError("Approved company information is temporarily unavailable.");
  return await response.json() as T;
}
