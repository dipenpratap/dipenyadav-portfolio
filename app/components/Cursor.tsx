'use client';

import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a, button, [data-magnetic], [data-tilt]';

/** Branded cursor for fine pointers only; touch and reduced-motion users keep the system cursor. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = ring.current, d = dot.current;
    if (!fine || reduced || !r || !d) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    let x = -100, y = -100, rx = x, ry = y, raf = 0, hover = false, down = false, shown = false;
    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      const s = down ? 0.75 : hover ? 1.9 : 1;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${s})`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      d.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      const over = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      if (over !== hover) { hover = over; r.dataset.hover = over ? '1' : ''; }
      if (!shown) { shown = true; root.dataset.cursorShown = '1'; }
      kick();
    };
    const press = () => { down = true; kick(); };
    const release = () => { down = false; kick(); };
    const leave = () => { shown = false; delete root.dataset.cursorShown; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      document.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
