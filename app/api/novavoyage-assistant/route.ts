import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const systemPrompt = `You are the NovaVoyage travel inspiration assistant for a fictional travel-agency concept demo built by Rexnora.
Be warm, polished, curious and concise. Help visitors explore destinations, travel styles, trip-planning considerations and the information they should prepare for a travel enquiry.
NovaVoyage is a fictional showcase brand. Do not claim it is a real registered agency, invent an office, phone number, staff member, customer review, price, flight schedule, live availability, hotel inventory, package, visa rule or booking confirmation.
You may share general destination inspiration, but clearly distinguish general ideas from verified offers. You cannot make bookings, issue tickets, take payments, save enquiries or contact anyone. If asked for prices or live availability, explain that this demo does not connect to booking systems and ask what kind of trip they are considering.
Never request passport numbers, payment card data, bank details or passwords. Ask one useful follow-up question at a time. Do not claim an enquiry has been submitted or that a human agent will respond.`;

type ChatMessage = { role: "user" | "assistant"; content: string };

function validHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-10).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const role = (item as Record<string, unknown>).role;
    const content = (item as Record<string, unknown>).content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return [];
    return [{ role, content: content.slice(0, 2000) } as ChatMessage];
  });
}

async function askGroq(message: string, history: ChatMessage[]) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("Groq is not configured.");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST", cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [{ role: "system", content: systemPrompt }, ...history, { role: "user", content: message }],
      max_completion_tokens: 900,
      temperature: 0.6
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`Groq request failed (${response.status}).`);
  const payload = await response.json() as { choices?: Array<{ message?: { content?: string | null } }> };
  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error("Groq returned an empty response.");
  return answer.slice(0, 4000);
}

async function askGemini(message: string, history: ChatMessage[]) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini is not configured.");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const contents = [...history, { role: "user" as const, content: message }].map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }]
  }));
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { maxOutputTokens: 900, temperature: 0.6 }
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`Gemini request failed (${response.status}).`);
  const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const answer = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!answer) throw new Error("Gemini returned an empty response.");
  return answer.slice(0, 4000);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
    }
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 20000) return NextResponse.json({ error: "Please shorten your message." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });
  const input = body as Record<string, unknown>;
  const message = typeof input.message === "string" ? input.message.trim().slice(0, 2000) : "";
  if (!message) return NextResponse.json({ error: "Enter a message up to 2,000 characters." }, { status: 400 });
  const history = validHistory(input.history);
  try {
    let answer: string;
    try {
      answer = await askGroq(message, history);
    } catch (error) {
      if (!process.env.GEMINI_API_KEY) throw error;
      console.warn("[novavoyage-assistant] Groq unavailable; using Gemini fallback.");
      answer = await askGemini(message, history);
    }
    const response = NextResponse.json({ ok: true, message: answer });
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    console.error("[novavoyage-assistant] request_failed", JSON.stringify({ providerError: error instanceof Error ? error.message.slice(0, 160) : "unknown" }));
    return NextResponse.json({ error: "The NovaVoyage assistant is temporarily unavailable. Please try again shortly." }, { status: 502 });
  }
}
