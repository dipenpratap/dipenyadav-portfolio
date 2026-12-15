'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const JourneyScene = dynamic(() => import('./JourneyScene'), { ssr: false });

/** WebGL is decoration: mount it after first paint so text and LCP never wait on three.js. */
export function JourneySceneLazy() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setOn(true), { timeout: 800 });
    else window.setTimeout(() => setOn(true), 200);
  }, []);
  return on ? <JourneyScene /> : null;
}
