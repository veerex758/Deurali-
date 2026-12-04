"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      window.location.assign("/admin");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't sign you in. Check your details and try again.");
      setBusy(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-card">
        <Link className="admin-back" href="/">← Back to Deurali Travel</Link>
        <span className="eyebrow"><i /> STAFF ACCESS</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage customer enquiries and follow-ups.</p>
        <form onSubmit={submit} className="admin-auth-form">
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error ? <p className="admin-auth-error" role="alert">{error}</p> : null}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span>↗</span></button>
        </form>
        <p className="admin-auth-note">Staff accounts are created by a Deurali administrator. Public visitors cannot register for dashboard access.</p>
      </div>
    </main>
  );
}
