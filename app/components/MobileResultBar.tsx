"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fixed bar on small screens so the outcome stays visible while filling in. It hides
 * itself while the full result (`targetId`) is on screen; the CSS only shows it on phones.
 */
export default function MobileResultBar({ label, value, tone = "neutral", targetId = "uitkomst" }: {
  label: string; value: string; tone?: "positive" | "negative" | "neutral"; targetId?: string;
}) {
  const [hidden, setHidden] = useState(false);
  const observed = useRef(false);
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || observed.current || typeof IntersectionObserver === "undefined") return;
    observed.current = true;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);
  return <a href={`#${targetId}`} className={`mobile-result-bar ${hidden ? "is-hidden" : ""}`} aria-hidden={hidden}>
    <span>{label}</span>
    <strong className={tone === "neutral" ? undefined : tone}>{value}</strong>
    <span className="mobile-result-link">Bekijk uitkomst ↓</span>
  </a>;
}
