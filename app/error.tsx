"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Keep the preview error boundary visible without logging visitor data.
    console.error("Deurali page error", error.digest ?? "unclassified");
  }, [error.digest]);

  return (
    <section className="section">
      <div className="container about-end">
        <span className="eyebrow"><i /> A SMALL DETOUR</span>
        <h2>Something didn’t load as expected.</h2>
        <p>Please try again, or contact the Deurali team by phone.</p>
        <button type="button" className="button button-dark" onClick={() => reset()}>Try again <span>↻</span></button>
      </div>
    </section>
  );
}
