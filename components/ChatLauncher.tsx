"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";

type ChatMessage = { role: "assistant" | "user"; text: string };

const welcome: ChatMessage = {
  role: "assistant",
  text: "Namaste. I’m Deurali’s travel assistant. I can explain the services listed by the agency, share inspiration about Nepal, and help prepare a flight or holiday enquiry. I can’t check live fares or confirm bookings."
};

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [conversationId, setConversationId] = useState("");
  const [contactConsent, setContactConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = window.sessionStorage.getItem("deurali_conversation_id");
    if (stored) setConversationId(stored);
  }, []);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setMessage("");
    setError("");
    setMessages((current) => [...current, { role: "user", text }]);
    setBusy(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversation_id: conversationId || undefined,
          contact_consent: contactConsent
        })
      });
      const result = await response.json() as { error?: string; message?: string; conversation_id?: string };
      if (!response.ok || !result.message) {
        throw new Error(result.error || "The assistant could not reply. Please use the enquiry form.");
      }
      if (result.conversation_id) {
        setConversationId(result.conversation_id);
        window.sessionStorage.setItem("deurali_conversation_id", result.conversation_id);
      }
      setMessages((current) => [...current, { role: "assistant", text: result.message! }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please try again or use the enquiry form.");
    } finally {
      setBusy(false);
    }
  }

  function startFresh() {
    window.sessionStorage.removeItem("deurali_conversation_id");
    setConversationId("");
    setMessages([welcome]);
    setContactConsent(false);
    setError("");
  }

  return (
    <div className="chat-launcher">
      <button className="chat-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="deurali-chat-panel">
        <span className="chat-orb" aria-hidden="true">✳</span>
        <span>Ask Deurali</span>
      </button>
      {open ? (
        <section className="chat-panel chat-panel-live" id="deurali-chat-panel" aria-label="Deurali travel assistant">
          <div className="chat-panel-head">
            <span className="chat-orb" aria-hidden="true">✳</span>
            <div><b>Deurali Travel Assistant</b><small>Travel guidance · Human support when needed</small></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close travel assistant">×</button>
          </div>
          <div className="chat-guardrail"><span aria-hidden="true">●</span> Verified service information · No live fares or booking confirmations</div>
          <div className="chat-transcript" ref={transcriptRef} aria-live="polite" aria-label="Conversation">
            {messages.map((item, index) => (
              <div className={\`chat-bubble \${item.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"}\`} key={index}>{item.text}</div>
            ))}
            {busy ? <div className="chat-bubble chat-bubble-assistant chat-typing">Deurali is thinking…</div> : null}
          </div>
          <div className="chat-consent">
            <label>
              <input type="checkbox" checked={contactConsent} onChange={(event) => setContactConsent(event.target.checked)} />
              <span>I agree Deurali may use contact details I share here to respond to my enquiry. <Link href="/privacy" target="_blank">Privacy notice</Link>.</span>
            </label>
          </div>
          {error ? <p className="chat-error" role="alert">{error}</p> : null}
          <form className="chat-compose" onSubmit={send}>
            <label className="visually-hidden" htmlFor="deurali-chat-input">Your message</label>
            <textarea id="deurali-chat-input" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about flights, Nepal or holidays…" rows={2} maxLength={2000} disabled={busy} />
            <button type="submit" disabled={busy || !message.trim()} aria-label="Send message">↗</button>
          </form>
          <div className="chat-panel-foot"><button type="button" onClick={startFresh}>New chat</button><span>Do not share passport or payment details.</span></div>
        </section>
      ) : null}
    </div>
  );
}
