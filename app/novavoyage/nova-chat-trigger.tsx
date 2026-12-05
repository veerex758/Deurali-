"use client";

export default function NovaChatTrigger() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("novavoyage:open-chat"))}>Chat with NovaVoyage <span>↗</span></button>;
}
