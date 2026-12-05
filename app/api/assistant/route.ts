import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { runDeuraliAgent, GeminiApiError, GeminiTransportError, GroqApiError, GroqTransportError } from "@/lib/gemini-agent";
import { supabaseRpc, SupabaseRequestError } from "@/lib/supabase-rest";
import { cleanVisitorMessage, hasExplicitContactConsent, isValidConversationId } from "@/lib/agent-policy.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "deurali_chat_token";

type StartConversation = { conversation_id: string; conversation_token: string };
type Conversation = { status: string; context_state?: unknown };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "This request could not be accepted." }, { status: 403 });
    }
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 20_000) return NextResponse.json({ error: "Please shorten your message." }, { status: 413 });
  if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "The travel assistant is being connected. Please use the enquiry form or contact the Deurali team." }, { status: 503 });
  }
  if (!process.env.DEURALI_AGENT_SECRET) {
    return NextResponse.json({ error: "The assistant service is not configured yet." }, { status: 503 });
  }

  let input: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 20_000) {
      return NextResponse.json({ error: "This request is too large. Please shorten it." }, { status: 413 });
    }
    input = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });
  }

  const body = input as Record<string, unknown>;
  const message = cleanVisitorMessage(body.message);
  if (!message) {
    return NextResponse.json({ error: "Please enter a message up to 2,000 characters." }, { status: 400 });
  }
  const contactConsent = hasExplicitContactConsent(body.contact_consent);
  const jar = await cookies();
  const currentToken = jar.get(COOKIE_NAME)?.value;
  let conversationId = typeof body.conversation_id === "string" ? body.conversation_id : "";
  let conversationToken = currentToken || "";
  let setNewToken = false;

  const requestId = crypto.randomUUID();
  let stage = "start_conversation";

  try {
    if (!conversationId) {
      const created = await supabaseRpc<StartConversation>("start_public_conversation", {
        p_agent_secret: process.env.DEURALI_AGENT_SECRET
      });
      if (!created?.conversation_id || !created?.conversation_token) {
        throw new Error("Could not start a conversation.");
      }
      conversationId = created.conversation_id;
      conversationToken = created.conversation_token;
      setNewToken = true;
    }
    if (!isValidConversationId(conversationId) || !isValidConversationId(conversationToken)) {
      return NextResponse.json({ error: "This chat session has expired. Start a new conversation." }, { status: 401 });
    }

    stage = "load_conversation";
    const conversation = await supabaseRpc<Conversation>("agent_get_conversation", {
      p_agent_secret: process.env.DEURALI_AGENT_SECRET,
      p_conversation_id: conversationId,
      p_conversation_token: conversationToken
    });

    if (["resolved", "archived"].includes(conversation.status)) {
      return NextResponse.json({ error: "This conversation is closed. Start a new chat to continue." }, { status: 409 });
    }

    const previousState = Array.isArray(conversation.context_state)
      ? conversation.context_state as Array<Record<string, unknown>>
      : [];
    stage = "ai_provider_interaction";
    const result = await runDeuraliAgent(message, previousState, {
      conversationId,
      conversationToken,
      contactConsent
    });

    stage = "save_turn";
    const saved = await supabaseRpc<{ ok?: boolean }>("agent_save_turn", {
      p_agent_secret: process.env.DEURALI_AGENT_SECRET,
      p_conversation_id: conversationId,
      p_conversation_token: conversationToken,
      p_user_message: message,
      p_assistant_message: result.text,
      p_context_state: result.state
    });
    if (!saved?.ok) throw new Error("Could not save conversation history.");

    const response = NextResponse.json({
      ok: true,
      conversation_id: conversationId,
      message: result.text
    }, { status: 200 });
    response.headers.set("Cache-Control", "private, no-store");
    if (setNewToken) {
      response.cookies.set(COOKIE_NAME, conversationToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/assistant",
        maxAge: 60 * 60 * 24 * 30
      });
    }
    return response;
  } catch (error) {
    const status = error instanceof SupabaseRequestError ? error.status : 502;
    const diagnostic = error instanceof GroqApiError
      ? { kind: "groq_api", httpStatus: error.httpStatus, model: error.model }
      : error instanceof GroqTransportError
        ? { kind: "groq_transport", reason: error.reason, model: error.model }
        : error instanceof GeminiApiError
          ? { kind: "gemini_api", httpStatus: error.httpStatus, apiStatus: error.apiStatus, apiCode: error.apiCode, apiMessage: error.apiMessage, model: error.model }
          : error instanceof GeminiTransportError
            ? { kind: "gemini_transport", reason: error.reason, model: error.model }
            : { kind: error instanceof SupabaseRequestError ? "supabase" : "unexpected", errorName: error instanceof Error ? error.name : "UnknownError" };
    console.error("[deurali-assistant] request_failed", JSON.stringify({ requestId, stage, ...diagnostic }));
    return NextResponse.json({
      error: status === 503
        ? "The assistant database is not configured yet. Please use the enquiry form or contact the Deurali team."
        : "I couldn't complete that message just now. Please try again or use the enquiry form.",
      request_id: requestId
    }, { status });
  }
}
