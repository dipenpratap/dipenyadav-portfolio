'use client';

import { useEffect } from 'react';

/** Writes scroll progress through each [data-scroll-progress] block to its --p (0–1) for CSS-driven scenes. */
export function ScrollProgress() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-progress]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const span = r.height - vh;
        const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
        el.style.setProperty('--p', p.toFixed(4));
        el.dataset.phase = p < 0.2 ? 'start' : p > 0.85 ? 'end' : 'mid';
        const steps = Number(el.dataset.steps);
        if (steps > 1) {
          // Hold on each step, then turn: plateaus around integers, eased transitions between.
          const raw = Math.min(steps - 1, Math.max(0, p * steps - 0.5));
          const i = Math.floor(raw);
          const f = raw - i;
          const e = f < 0.3 ? 0 : f > 0.7 ? 1 : ((x) => x * x * (3 - 2 * x))((f - 0.3) / 0.4);
          el.style.setProperty('--step', (i + e).toFixed(4));
          el.style.setProperty('--tw', reduced ? '0' : Math.sin(Math.PI * e).toFixed(4));
        }
      }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return null;
}
