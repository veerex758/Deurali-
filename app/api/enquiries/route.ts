import { NextResponse } from "next/server";
import { validateEnquiry } from "@/lib/enquiry-validation.js";
import { supabaseRpc, SupabaseRequestError } from "@/lib/supabase-rest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 20_000) {
    return NextResponse.json({ error: "This enquiry is too large. Please shorten your message." }, { status: 413 });
  }

  let input: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 20_000) {
      return NextResponse.json({ error: "This request is too large. Please shorten it." }, { status: 413 });
    }
    input = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Please send a valid enquiry form." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Please send a valid enquiry form." }, { status: 400 });
  }

  const validation = validateEnquiry(input as Record<string, unknown>);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  if (!process.env.DEURALI_AGENT_SECRET) {
    return NextResponse.json({ error: "The enquiry inbox is being configured. Please call the Deurali team." }, { status: 503 });
  }

  try {
    const saved = await supabaseRpc<{ ok?: boolean; error?: string; reference_code?: string }>("submit_website_enquiry", {
      p_agent_secret: process.env.DEURALI_AGENT_SECRET,
      p_enquiry: {
        ...validation.data,
        contact_consent: true
      }
    });
    if (!saved?.ok || !saved.reference_code) {
      return NextResponse.json({ error: saved?.error || "We couldn't save your enquiry. Please call the Deurali team." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, reference_code: saved.reference_code }, { status: 201 });
  } catch (error) {
    const status = error instanceof SupabaseRequestError ? error.status : 502;
    return NextResponse.json({
      error: status === 503
        ? "The enquiry inbox is not configured yet. Please call the Deurali team."
        : "We couldn't connect to the enquiry inbox. Please try again or call the Deurali team."
    }, { status });
  }
}
