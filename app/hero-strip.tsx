"use client";

import { useEffect, useRef } from "react";

type Props = { images: string[] };

const COPIES = 3;
const GAP = 26;
const AUTO_SPEED = 0.035; // px per ms, slow drift

/** Looping 3D photo strip: drifts on its own, can be dragged, tilts cards by distance from centre. */
export default function HeroStrip({ images: base }: Props) {
  const images = [...base, ...base];
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let offset = 0;
    let velocity = 0;
    let dragging = false;
    let hovering = false;
    let lastX = 0;
    let last = performance.now();
    let raf = 0;

    const measure = () => {
      const first = cardRefs.current[0];
      const cardW = first ? first.offsetWidth : 190;
      return { cardW, step: cardW + GAP, wrapW: wrap.clientWidth };
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const { cardW, step, wrapW } = measure();
      const total = step * images.length;

      if (!dragging) {
        const drift = reduce || hovering ? 0 : AUTO_SPEED;
        offset += (velocity + drift) * dt;
        velocity *= Math.pow(0.0025, dt / 1000); // inertia decay
        if (Math.abs(velocity) < 0.0005) velocity = 0;
      }
      offset = ((offset % total) + total) % total;

      const half = wrapW / 2;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        // x of card centre relative to wrap centre, wrapped so the loop is seamless
        let x = i * step + cardW / 2 - offset - half;
        x = ((((x + total * COPIES) % total) + total) % total);
        if (x > total / 2) x -= total;
        // place copies around the centre
        const norm = Math.max(-1.35, Math.min(1.35, x / half));
        const rotate = reduce ? 0 : -norm * 42;
        const depth = -Math.abs(norm) * 90;
        const scale = 1 - Math.abs(norm) * 0.07;
        el.style.transform = `translate3d(${x - cardW / 2}px,0,${depth}px) rotateY(${rotate}deg) scale(${scale})`;
        el.style.opacity = String(Math.max(0, 1 - Math.max(0, Math.abs(norm) - 0.95) * 2.6));
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      wrap.setPointerCapture(e.pointerId);
      wrap.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      offset -= dx;
      velocity = -dx / 16;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      wrap.classList.remove("is-dragging");
      if (wrap.hasPointerCapture(e.pointerId)) wrap.releasePointerCapture(e.pointerId);
    };
    const enter = () => { hovering = true; };
    const leave = () => { hovering = false; };

    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);
    wrap.addEventListener("pointerenter", enter);
    wrap.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
      wrap.removeEventListener("pointerenter", enter);
      wrap.removeEventListener("pointerleave", leave);
    };
  }, [images.length]);

  return (
    <div className="hero-strip" ref={wrapRef} aria-hidden="true">
      {images.map((src, i) => (
        <img
          key={`${src}-${i}`}
          ref={(el) => { cardRefs.current[i] = el; }}
          src={src}
          alt=""
          width="400"
          height="460"
          draggable={false}
          loading="eager"
        />
      ))}
    </div>
  );
}
