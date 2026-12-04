"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type RevealProps = { children: ReactNode; className?: string; delay?: number };

export default function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    document.documentElement.classList.add("motion-ready");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    let revealed = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (revealed) return;
      const bounds = node.getBoundingClientRect();
      const inViewport =
        bounds.bottom > 0 &&
        bounds.right > 0 &&
        bounds.top < window.innerHeight &&
        bounds.left < window.innerWidth;

      if (inViewport) {
        revealed = true;
        setVisible(true);
        observer?.unobserve(node);
        window.removeEventListener("scroll", reveal);
        window.removeEventListener("resize", reveal);
      }
    };

    observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting || entry.intersectionRatio > 0)) {
        reveal();
      }
    }, { threshold: 0, rootMargin: "0px" });

    observer.observe(node);
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal, { passive: true });
    reveal();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("resize", reveal);
    };
  }, []);

  const style = { "--reveal-delay": String(Math.max(0, Math.min(delay, 500))) + "ms" } as CSSProperties;
  return <div ref={element} className={["reveal", visible ? "is-visible" : "", className].filter(Boolean).join(" ")} style={style}>{children}</div>;
}
