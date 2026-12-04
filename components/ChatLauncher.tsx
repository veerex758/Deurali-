"use client";

import { useState } from "react";

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);

  return (
    <div className="chat-launcher">
      <button className="chat-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span className="chat-orb" aria-hidden="true">✳</span>
        <span>Travel guidance</span>
      </button>
      {open ? (
        <section className="chat-panel" aria-label="Travel guidance shortcuts">
          <div className="chat-panel-head">
            <span className="chat-orb" aria-hidden="true">✳</span>
            <div><b>How can we help?</b><small>Guided shortcuts · Concept preview</small></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close travel guidance">×</button>
          </div>
          <div className="chat-message">
            <b>Namaste.</b>
            <p>Choose the kind of help you need. This preview does not have live fares or booking availability.</p>
          </div>
          <a className="chat-option" href="/flights#flight-enquiry">I need a flight enquiry <span>↗</span></a>
          <a className="chat-option" href="/nepal-holidays">I’m exploring Nepal <span>↗</span></a>
          <a className="chat-option" href="/contact">I’d like to speak to the team <span>↗</span></a>
        </section>
      ) : null}
    </div>
  );
}
