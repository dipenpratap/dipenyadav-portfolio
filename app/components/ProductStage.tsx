import type { CSSProperties } from 'react';

/**
 * Scroll-driven product story: one device morphs lobby tablet → countertop POS → staff iPhone.
 * Pure CSS from --step (0..2, with holds) and --tw (twist during each morph), both set by ScrollProgress.
 * All UI is illustrative, built in markup, with generic placeholder names.
 */

const STEPS = [
  { title: 'Guests join a live queue', body: 'Walk-ins check in at a kiosk or by QR and watch their place update live. Bookings land in the same server-ranked line, so every screen agrees.', device: 'Lobby tablet' },
  { title: 'One checkout for every business', body: 'Card on Stripe Terminal readers, cash or payment QR, with tips, receipts and approver-controlled refunds, for restaurant, retail and services.', device: 'Countertop POS' },
  { title: 'Staff run the floor from their phone', body: 'A native SwiftUI app with personal PIN sign-in, push notifications and the same live queue, released in lockstep with the web.', device: 'iOS staff app' },
] as const;

const QUEUE = [
  ['A12', 'Guest A', 'Consultation', 'Now serving'],
  ['A13', 'Guest B', 'Walk-in', '~6 min'],
  ['A14', 'Guest C', 'Follow-up', '~12 min'],
  ['A15', 'Guest D', 'Booking 2:30', '~18 min'],
] as const;

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const QrGlyph = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 21 21" className={className} aria-hidden="true" fill="currentColor">
    <path d="M0 0h7v7H0zm2 2v3h3V2zM14 0h7v7h-7zm2 2v3h3V2zM0 14h7v7H0zm2 2v3h3v-3zM9 0h2v2H9zm0 4h3v3H9zm-1 5h3v2H8zm5 0h2v3h-2zm4 0h4v2h-4zm-8 4h2v4H9zm3 2h3v2h-3zm5-2h2v3h-2zm2 4h2v4h-2zm-5 2h3v2h-3zm-3 2h2v2H9zm6-6h2v2h-2z" />
  </svg>
);

function TabletScreen() {
  return (
    <div className="screen screen-0 grid grid-cols-[1.35fr_1fr] gap-4 p-5" style={vars({ '--k': 0 })}>
      <div>
        <div className="mb-3 flex items-center justify-between text-[11px] font-bold tracking-widest text-white/55 uppercase">
          <span>Live queue · Lobby</span>
          <span className="flex items-center gap-1.5 normal-case tracking-normal"><span className="pulse size-1.5 rounded-full bg-brand" />Live</span>
        </div>
        <ul className="space-y-2">
          {QUEUE.map(([num, name, svc, eta], i) => (
            <li key={num} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12.5px] ${i === 0 ? 'bg-brand-deep/30 ring-1 ring-brand/50' : 'bg-white/[0.05]'}`}>
              <span className="w-9 font-bold text-white tnum">{num}</span>
              <span className="flex-1"><span className="block font-semibold text-white">{name}</span><span className="text-white/55">{svc}</span></span>
              <span className={i === 0 ? 'font-bold text-brand' : 'text-white/65 tnum'}>{eta}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex-1 rounded-xl bg-white/[0.05] p-4">
          <p className="text-[10px] font-bold tracking-widest text-white/55 uppercase">Now serving</p>
          <p className="mt-1 text-[54px] leading-none font-bold tracking-tight text-brand tnum">A12</p>
          <p className="mt-2 text-[12px] text-white/60">Next: A13, A14</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white p-3 text-ink">
          <QrGlyph className="size-12 shrink-0" />
          <p className="text-[11.5px] leading-snug font-semibold">Scan to join the line<span className="block font-normal text-ink/60">No app needed</span></p>
        </div>
      </div>
    </div>
  );
}

function PosScreen() {
  return (
    <div className="screen screen-1 grid grid-cols-[1.2fr_1fr] gap-4 p-5" style={vars({ '--k': 1 })}>
      <div className="flex flex-col">
        <p className="mb-3 text-[11px] font-bold tracking-widest text-white/55 uppercase">Order · Guest A</p>
        <div className="space-y-2 text-[12.5px] text-white/80">
          {[['Consultation', '$40.00'], ['Tax', '$3.30']].map(([l, v]) => (
            <div key={l} className="flex justify-between"><span>{l}</span><span className="tnum">{v}</span></div>
          ))}
          <div className="flex justify-between text-white/55"><span>Tip</span><span>Ask on reader</span></div>
        </div>
        <div className="mt-auto flex items-end justify-between border-t border-white/10 pt-3">
          <span className="text-[13px] font-semibold text-white">Total</span>
          <span className="text-[30px] leading-none font-bold text-white tnum">$43.30</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 text-[12.5px] font-semibold">
        <span className="flex flex-1 items-center justify-center rounded-xl bg-brand-deep text-white">Card</span>
        <span className="flex flex-1 items-center justify-center rounded-xl bg-white/10 text-white">Cash</span>
        <span className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 text-white"><QrGlyph className="size-3.5" />Payment QR</span>
      </div>
    </div>
  );
}

function PhoneScreen() {
  return (
    <div className="screen screen-2 flex flex-col px-4 pt-9 pb-4" style={vars({ '--k': 2 })}>
      <div className="mx-auto mb-4 h-[22px] w-[78px] rounded-full bg-black" />
      <p className="text-[11px] font-semibold text-white/55">Today · Front desk</p>
      <p className="mb-4 text-[20px] font-bold text-white">Queue</p>
      <div className="mb-3 rounded-2xl bg-white/[0.07] p-3.5">
        <p className="text-[10px] font-bold tracking-widest text-white/55 uppercase">Next up</p>
        <p className="mt-1 text-[16px] font-bold text-white">Guest B · A13</p>
        <p className="text-[11.5px] text-white/60">Walk-in · waited 6 min</p>
        <span className="mt-3 block rounded-xl bg-brand-deep py-2.5 text-center text-[12px] font-bold text-white">Start service</span>
      </div>
      <ul className="space-y-1.5 text-[12px]">
        {QUEUE.slice(2).map(([num, name, , eta]) => (
          <li key={num} className="flex justify-between rounded-xl bg-white/[0.04] px-3 py-2.5 text-white/80">
            <span><span className="mr-2 font-bold text-white tnum">{num}</span>{name}</span>
            <span className="text-white/55 tnum">{eta}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex justify-around pt-3 text-[10px] text-white/45">
        <span className="font-semibold text-brand">Queue</span><span>Checkout</span><span>Shifts</span>
      </div>
    </div>
  );
}

export function ProductStage() {
  return (
    <div data-scroll-progress data-steps={STEPS.length} className="stage relative h-[340svh]" style={vars({ '--p': 1, '--step': 0, '--tw': 0 })}>
      <div className="stage-sticky sticky top-0 grid h-svh items-center">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] md:gap-12">
          <ol className="stage-steps relative md:order-1 order-2" aria-label="How Queuella works">
            <span className="stage-rail" aria-hidden="true"><span /></span>
            {STEPS.map((st, k) => (
              <li key={st.title} className="stage-step" style={vars({ '--k': k })}>
                <span className="stage-num tnum" aria-hidden="true">{k + 1}</span>
                <p className="mb-1 text-[12.5px] font-medium text-brand">{st.device}</p>
                <h3 className="mb-2 text-[clamp(20px,2.2vw,26px)] leading-tight font-semibold tracking-[-0.02em] text-balance">{st.title}</h3>
                <p className="stage-body text-[15px] leading-relaxed text-white/70">{st.body}</p>
              </li>
            ))}
          </ol>

          <div className="stage-viewport relative md:order-2 order-1" role="img" aria-label="Illustration: the same Queuella floor shown on a lobby tablet, a countertop point of sale with a card reader, and the staff iPhone app">
            <div className="stage-scale">
              <div className="stage-floor-shadow" aria-hidden="true" />
              <div className="stage-qr-card" aria-hidden="true">
                <QrGlyph className="size-9" />
                <span>Table 4<br />Scan to order or join</span>
              </div>
              <div className="stage-stand" aria-hidden="true"><span /><span /></div>
              <div className="stage-reader" aria-hidden="true">
                <div className="stage-reader-screen">
                  <span className="text-[19px] font-bold text-white tnum">$43.30</span>
                  <svg viewBox="0 0 24 24" className="mt-2 size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8.5 8a6 6 0 0 1 0 8M12 5.5a10 10 0 0 1 0 13M5 10.5a2.5 2.5 0 0 1 0 3" /></svg>
                  <span className="mt-1 text-[10px] text-white/60">Tap, insert or swipe</span>
                </div>
              </div>
              <div className="stage-toast" aria-hidden="true">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-[13px] font-bold text-white">Q</span>
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between text-[11px] text-white/55"><span className="font-semibold text-white/80">Queuella</span>now</span>
                  <span className="block truncate text-[12.5px] font-semibold text-white">A16 checked in · 4 waiting</span>
                </span>
              </div>
              <div className="stage-device" aria-hidden="true">
                <div className="stage-screen">
                  <TabletScreen />
                  <PosScreen />
                  <PhoneScreen />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
