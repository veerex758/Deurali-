"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  ["/", "Home"],
  ["/flights", "Flights"],
  ["/nepal-holidays", "Nepal"],
  ["/other-holidays", "Other holidays"],
  ["/about-us", "About us"],
  ["/faqs", "FAQs"],
  ["/contact", "Contact"]
] as const;

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    navRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span>Independent travel specialists <i /> Established 2005</span>
          <a href="tel:+442089527061">Speak to our South Harrow team <b>0208 952 7061</b></a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-lockup" aria-label="Deurali Travel home" onClick={() => setOpen(false)}>
            <span className="brand-symbol">
              <svg viewBox="0 0 104 104" aria-hidden="true">
                <path d="M62 5h23v52c0 26-17 43-42 43C19 100 1 82 1 59c0-25 18-43 43-43 6 0 12 1 18 4V5Z" fill="currentColor" />
                <path d="M62 43c-5-6-11-9-18-9-15 0-25 10-25 25s10 25 24 25 19-10 19-25V43Z" fill="var(--paper)" />
              </svg>
            </span>
            <span className="brand-type">
              <span className="brand-name">Deurali <b>Travel</b></span>
              <span className="brand-tagline">wherever you fly<span>…</span></span>
            </span>
          </Link>

          <button
            ref={toggleRef}
            type="button"
            className={open ? "menu-toggle is-open" : "menu-toggle"}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="primary-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <span /><span />
          </button>

          <nav ref={navRef} id="primary-navigation" className={open ? "primary-nav is-open" : "primary-nav"} aria-label="Main navigation" onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const items = navRef.current?.querySelectorAll<HTMLElement>("a[href]");
            if (!items?.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
          }}>
            {links.map(([href, label]) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={active ? "nav-link active" : "nav-link"}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
            <Link href="/flights#flight-enquiry" className="nav-cta" onClick={() => setOpen(false)}>
              Plan your trip <span aria-hidden="true">↗</span>
            </Link>
          </nav>
        </div>
        {open ? <button className="nav-backdrop" type="button" aria-label="Close navigation menu" onClick={() => { setOpen(false); toggleRef.current?.focus(); }} /> : null}
      </header>
    </>
  );
}
