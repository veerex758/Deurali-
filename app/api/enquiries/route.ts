import { NextResponse } from "next/server";
import { validateEnquiry } from "@/lib/enquiry-validation.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 20_000) {
    return NextResponse.json({ error: "This enquiry is too large. Please shorten your message." }, { status: 413 });
  }

  let input: unknown;
  try {
    input = await request.json();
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

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({
      error: "The enquiry inbox is not connected in this private preview. Please call the Deurali team instead."
    }, { status: 503 });
  }

  const referenceCode = `DT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/leads`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        ...validation.data,
        reference_code: referenceCode
      })
    });

    if (!response.ok) {
      return NextResponse.json({
        error: "We couldn't save your enquiry just now. Please call the Deurali team."
      }, { status: 502 });
    }

    return NextResponse.json({ ok: true, reference_code: referenceCode }, { status: 201 });
  } catch {
    return NextResponse.json({
      error: "We couldn't connect to the enquiry inbox. Please try again or call the Deurali team."
    }, { status: 502 });
  }
}
