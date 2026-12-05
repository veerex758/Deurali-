"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
const welcome: Message = { role: "assistant", content: "Hello, and welcome to NovaVoyage. ✨ I can help you explore destinations, compare travel styles and prepare for a trip enquiry. Where have you been dreaming of?" };

export default function NovaChat() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const transcript = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("novavoyage:open-chat", openChat);
    return () => window.removeEventListener("novavoyage:open-chat", openChat);
  }, []);
  useEffect(() => {
    transcript.current?.scrollTo({ top: transcript.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setValue("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/novavoyage-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages.slice(-10) })
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok || !result.message) throw new Error(result.error || "The assistant is unavailable. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: result.message! }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setMessages([welcome]);
    setError("");
    setValue("");
  }

  return <div className="nova-chat">
    <button className="nova-chat-toggle" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}><span>✳</span> Chat with us</button>
    {open && <section className="nova-chat-panel" aria-label="NovaVoyage travel assistant">
      <header><span className="nova-chat-avatar">N</span><div><b>NovaVoyage Assistant</b><small>Here to inspire your next journey</small></div><button type="button" aria-label="Close chat" onClick={() => setOpen(false)}>×</button></header>
      <div className="nova-chat-disclaimer">DEMO ASSISTANT · NO LIVE PRICES OR BOOKINGS</div>
      <div className="nova-chat-transcript" ref={transcript} aria-live="polite">{messages.map((message, index) => <div key={index} className={message.role === "user" ? "nova-bubble nova-bubble-user" : "nova-bubble"}>{message.content}</div>)}{busy && <div className="nova-bubble nova-bubble-thinking">NovaVoyage is thinking…</div>}</div>
      {error && <p className="nova-chat-error" role="alert">{error}</p>}
      <form className="nova-chat-compose" onSubmit={send}><label className="nova-sr-only" htmlFor="nova-message">Your message</label><textarea id="nova-message" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Where would you love to go?" rows={2} maxLength={2000} disabled={busy}/><button type="submit" disabled={busy || !value.trim()} aria-label="Send message">↗</button></form>
      <div className="nova-chat-foot"><button type="button" onClick={reset}>Start a new chat</button><span>Don’t share payment or passport details.</span></div>
    </section>}
  </div>;
}
