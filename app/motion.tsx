"use client";

import { useEffect } from "react";

/** Headline whose words slide up from a mask when the heading enters the viewport. */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="w"><span className="wi" style={{ ["--i" as string]: i }}>{word}</span></span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

const SLIDE = [
  ".section-heading", ".about-top > *", ".about-stats > *", ".about-text > *", ".car-card > *", ".faq-title", ".contact-copy", ".inquiry-form", ".footer-cta",
];
const STAGGER = [
  ".tour-card", ".explore-card", ".transfer-card", ".gallery-grid > *", ".steps-grid > *", ".faq-list > *", ".price-strip", ".gallery-wide", ".faq-visual", ".review-card", ".fact-grid > *", ".about-photos > *",
];

/** Scroll-in animations for the whole page. Content stays visible without JS. */
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const root = document.documentElement;
    root.classList.add("reveal-on");

    const targets = new Set<HTMLElement>();
    const mark = (selector: string, stagger: boolean) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (el.closest(".hero")) return;
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        const idx = stagger ? Math.max(0, siblings.indexOf(el)) : 0;
        el.dataset.r = stagger ? "pop" : "up";
        el.style.setProperty("--d", `${Math.min(idx, 5) * 110}ms`);
        targets.add(el);
      });
    };
    SLIDE.forEach((s) => mark(s, false));
    STAGGER.forEach((s) => mark(s, true));
    document.querySelectorAll<HTMLElement>(".section h2, .hero h1").forEach((h) => { h.classList.add("words"); targets.add(h); });

    const reveal = (el: HTMLElement) => {
      el.classList.add("is-in");
      if (el.dataset.r) {
        const d = parseInt(el.style.getPropertyValue("--d") || "0", 10);
        window.setTimeout(() => { delete el.dataset.r; el.style.removeProperty("--d"); }, 1200 + d);
      }
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { reveal(e.target as HTMLElement); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((el) => io.observe(el));
    const heroH1 = document.querySelector<HTMLElement>(".hero h1");
    if (heroH1) requestAnimationFrame(() => requestAnimationFrame(() => heroH1.classList.add("is-in")));

    return () => { io.disconnect(); root.classList.remove("reveal-on"); };
  }, []);
  return null;
}
