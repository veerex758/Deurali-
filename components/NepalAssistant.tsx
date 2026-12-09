"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };
const welcome: ChatMessage = {
  role: "assistant",
  content: "Namaste! I can help explain the travel services and contact details listed for Deurali Travel & Tours, and share general Nepal destination guidance. I cannot confirm current package availability, prices or bookings."
};

export default function NepalAssistant() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const transcript = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcript.current?.scrollTo({ top: transcript.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, busy]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    const history = messages.slice(-8);
    setMessages((current) => [...current, { role: "user", content: message }]);
    setText("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/nepal/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok || !result.message) throw new Error(result.error || "The assistant could not reply just now.");
      setMessages((current) => [...current, { role: "assistant", content: result.message! }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please use the trip enquiry form or contact Deurali.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="np-chat">
      {open ? (
        <section className="np-chat-panel" aria-label="Deurali Nepal travel assistant">
          <div className="np-chat-head"><span className="np-chat-orb">✳</span><div><b>Ask Deurali Nepal</b><small>Travel information assistant</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chat">×</button></div>
          <p className="np-chat-notice">Answers use the published business-directory knowledge base. Current services must be reconfirmed.</p>
          <div className="np-chat-messages" ref={transcript} aria-live="polite">
            {messages.map((item, index) => <div key={index} className={"np-chat-message " + item.role}>{item.content}</div>)}
            {busy ? <div className="np-chat-message assistant">Checking the published information…</div> : null}
          </div>
          {error ? <p className="np-chat-error" role="alert">{error}</p> : null}
          <form className="np-chat-compose" onSubmit={send}>
            <label className="np-visually-hidden" htmlFor="np-chat-input">Ask a question</label>
            <input id="np-chat-input" value={text} onChange={(event) => setText(event.target.value)} maxLength={1500} placeholder="Ask about Nepal travel…" disabled={busy}/>
            <button type="submit" disabled={busy || !text.trim()} aria-label="Send message">↗</button>
          </form>
          <div className="np-chat-foot">Do not share passport, payment or sensitive personal details.</div>
        </section>
      ) : null}
      <button className="np-chat-toggle" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}><span>✳</span> Ask about Nepal</button>
    </div>
  );
}