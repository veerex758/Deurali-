import { NextResponse } from "next/server";
import { validateNepalEnquiry } from "@/lib/nepal-enquiry-validation.js";
import { NepalBackendError, submitNepalEnquiry } from "@/lib/nepal-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16000) return NextResponse.json({ error: "Please shorten your enquiry." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
    }
  }
  if (process.env.NEPAL_ENQUIRIES_ENABLED !== "true") {
    return NextResponse.json({ error: "This Nepal concept preview is not accepting real enquiries yet. Please contact Deurali directly." }, { status: 503 });
  }
  let input: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 16000) return NextResponse.json({ error: "Please shorten your enquiry." }, { status: 413 });
    input = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Please send a valid enquiry." }, { status: 400 });
  }
  const validation = validateNepalEnquiry(input as Record<string, unknown>);
  if (!validation.ok || !validation.data) {
    return NextResponse.json({ error: validation.error || "Please check your enquiry details." }, { status: 400 });
  }
  try {
    const saved = await submitNepalEnquiry(validation.data);
    if (!saved?.ok || !saved.reference_code) return NextResponse.json({ error: saved?.error || "We could not save this enquiry. Please try again." }, { status: 400 });
    const response = NextResponse.json({ ok: true, reference_code: saved.reference_code }, { status: 201 });
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    const status = error instanceof NepalBackendError ? error.status : 502;
    return NextResponse.json({
      error: status === 503 ? "The Nepal enquiry inbox is being configured. Please contact Deurali directly." : "We could not connect to the Nepal enquiry inbox. Please try again.",
    }, { status });
  }
}