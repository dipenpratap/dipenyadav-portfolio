import Image from 'next/image';
import type { ReactNode } from 'react';
import { ExternalArrow, NewTab } from './components/Arrow';
import { EmailLink } from './components/EmailLink';
import { HeroCanvasLazy } from './components/HeroCanvasLazy';
import { PhoneMockup, PosMockup, QueueMockup } from './components/Mockups';
import { Nav } from './components/Nav';
import { AWS_CERTS, BUILT, COMPETENCIES, CUSTOMERS, EDUCATION, EXPERIENCE, HIGHLIGHTS, OTHER_CERTS, SKILLS } from './data';

const WRAP = 'mx-auto w-full max-w-[1040px] px-5 sm:px-8';
const BTN = 'inline-flex items-center gap-2 rounded-lg px-5 py-3 text-[15px] font-semibold transition-colors';
const BTN_PRIMARY = `${BTN} bg-brand-deep text-white hover:bg-[#a93226]`;
const BTN_GHOST_DARK = `${BTN} border border-white/25 text-white hover:border-white/60 hover:bg-white/5`;

function SectionHeading({ id, children, dark = false }: { id?: string; children: ReactNode; dark?: boolean }) {
  return (
    <h2 id={id} className={`mb-10 text-[clamp(26px,3.6vw,36px)] leading-tight font-semibold tracking-[-0.02em] text-balance ${dark ? 'text-white' : 'text-gray-950'}`}>
      {children}
    </h2>
  );
}

function External({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalArrow />
      <NewTab />
    </a>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main" className="fixed top-2 left-2 z-[60] -translate-y-16 rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink focus:translate-y-0">
        Skip to content
      </a>
      <Nav />

      {/* HERO */}
      <section id="top" className="relative flex min-h-[92svh] items-center overflow-hidden bg-ink">
        <HeroCanvasLazy />
        <div className="hero-veil" aria-hidden="true" />
        <div className={`${WRAP} relative z-10 pt-32 pb-24`}>
          <div className="flex flex-col-reverse items-start gap-12 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="mb-7 max-w-[18ch] text-[clamp(36px,6vw,64px)] leading-[1.04] font-semibold tracking-[-0.03em] text-balance text-white">
                I build the software restaurants, shops and service businesses run on.
              </h1>
              <p className="mb-4 max-w-[36rem] text-[18px] leading-relaxed text-white/80">
                I&rsquo;m Dipendra Yadav, founder of{' '}
                <a href="https://queuella.com" target="_blank" rel="noopener noreferrer" className="font-medium text-white underline decoration-white/40 hover:decoration-white">
                  Queuella<NewTab />
                </a>
                : checkout, bookings and queues on one platform, with a native iOS app. I&rsquo;m also a senior data engineer at Liberty Mutual, building regulated, enterprise-scale pipelines since 2021.
              </p>
              <p className="mb-10 text-[15px] text-white/65">Available for select roles and advisory.</p>
              <div className="flex flex-wrap gap-3">
                <a href="#queuella" className={BTN_PRIMARY}>See the Queuella case study</a>
                <a href="#contact" className={BTN_GHOST_DARK}>Get in touch</a>
              </div>
            </div>

            <figure className="flex shrink-0 flex-col items-center gap-3 self-center">
              <div className="size-40 overflow-hidden rounded-full border border-white/15 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)] sm:size-52 md:size-60">
                <Image
                  src="/headshot.jpg"
                  alt="Dipendra P. Yadav"
                  width={900}
                  height={1200}
                  priority
                  sizes="(min-width: 768px) 240px, (min-width: 640px) 208px, 160px"
                  className="size-full object-cover object-[50%_18%]"
                />
              </div>
              <figcaption className="text-[14px] text-white/70">
                <span className="font-semibold text-white/90">Dipendra P. Yadav</span> · Round Rock, TX
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <main id="main">
        {/* QUEUELLA CASE STUDY */}
        <section id="queuella" aria-labelledby="queuella-title" className="border-t border-white/5 bg-ink pt-24 pb-28 text-white">
          <div className={WRAP}>
            <p className="mb-3 text-[14px] text-white/60 tnum">Case study · 2024 – present</p>
            <h2 id="queuella-title" className="mb-12 max-w-[24ch] text-[clamp(30px,4.6vw,48px)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">
              Queuella: checkout, bookings and queues for restaurants, retail and services.
            </h2>

            <div className="mb-16 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="mb-3 text-[17px] font-semibold">The problem</h3>
                <p className="max-w-prose text-[16px] leading-relaxed text-white/75">
                  Small businesses juggle a paper list, a booking tool, a card reader and a messaging app. Guests do not know how long they will wait, and staff re-key the same
                  information in three places. Most tools also assume one country and one tax regime.
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-[17px] font-semibold">What I did</h3>
                <p className="max-w-prose text-[16px] leading-relaxed text-white/75">
                  Designed, built and operate the whole thing: product, web platform, native iOS app, payments, cloud infrastructure and the security program. One engineer directing an
                  AI-assisted workflow, shipped in production.
                </p>
              </div>
            </div>

            <div className="mb-4 grid items-start gap-5 md:grid-cols-[1.3fr_1fr_0.7fr]">
              <QueueMockup />
              <PosMockup />
              <PhoneMockup />
            </div>
            <p className="mb-20 text-[13px] text-white/55">Illustrative UI built for this page. No real customer data.</p>

            <h3 className="mb-6 text-[20px] font-semibold tracking-[-0.01em]">In production</h3>
            <ul className="mb-20 grid border-t border-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {CUSTOMERS.map((c) => (
                <li key={c.name} className="border-b border-white/10 py-5 pr-6">
                  <p className="text-[16px] font-semibold">{c.name}</p>
                  <p className="mt-1 text-[14px] text-white/60">{c.where}</p>
                </li>
              ))}
            </ul>

            <h3 className="mb-6 text-[20px] font-semibold tracking-[-0.01em]">What I built</h3>
            <dl className="mb-20 grid gap-x-12 border-t border-white/10 md:grid-cols-2">
              {BUILT.map((b) => (
                <div key={b.title} className="border-b border-white/10 py-5">
                  <dt className="mb-1.5 text-[16px] font-semibold">{b.title}</dt>
                  <dd className="text-[15px] leading-relaxed text-white/70">{b.body}</dd>
                </div>
              ))}
            </dl>

            <h3 className="mb-6 text-[20px] font-semibold tracking-[-0.01em]">Engineering</h3>
            <ul className="mb-12 max-w-[46rem] space-y-3.5">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex gap-3 text-[16px] leading-relaxed text-white/80">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brand" />
                  {h}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <External href="https://queuella.com" className={BTN_PRIMARY}>Visit queuella.com</External>
              <a href="#contact" className={BTN_GHOST_DARK}>Talk to me about it</a>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" aria-labelledby="experience-title" className={`${WRAP} pt-24 pb-16`}>
          <SectionHeading id="experience-title">Experience</SectionHeading>
          <p className="-mt-4 mb-12 max-w-prose text-[17px] leading-relaxed text-gray-700">
            Founder first, with a data-engineering career underneath it: years of building pipelines that regulated businesses can audit.
          </p>
          <ol className="border-t border-gray-200">
            {EXPERIENCE.map((exp) => (
              <li key={exp.title + exp.company} className="grid gap-x-10 gap-y-3 border-b border-gray-200 py-8 md:grid-cols-[15rem_1fr]">
                <div>
                  <p className="text-[14px] font-medium text-gray-900 tnum">{exp.period}</p>
                  <p className="mt-0.5 text-[14px] text-gray-600">{exp.location}</p>
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-gray-950">{exp.title}</h3>
                  {'href' in exp ? (
                    <External href={exp.href} className="mt-0.5 inline-flex items-center gap-1 text-[15px] font-medium text-brand-deep hover:underline">{exp.company}</External>
                  ) : (
                    <p className="mt-0.5 text-[15px] font-medium text-brand-deep">{exp.company}</p>
                  )}
                  <ul className="mt-4 max-w-prose space-y-2">
                    {exp.bullets.map((b) => (
                      <li key={b} className="flex gap-3 text-[15.5px] leading-relaxed text-gray-700">
                        <span aria-hidden="true" className="mt-[0.65em] size-1 shrink-0 rounded-full bg-gray-400" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* SKILLS */}
        <section id="skills" aria-labelledby="skills-title" className={`${WRAP} py-16`}>
          <SectionHeading id="skills-title">Skills</SectionHeading>
          <p className="-mt-4 mb-10 max-w-[48rem] text-[17px] leading-relaxed text-gray-700">{COMPETENCIES.join(' · ')}</p>
          <dl className="grid border-t border-gray-200 md:grid-cols-2 md:gap-x-12">
            {SKILLS.map(({ cat, items }) => (
              <div key={cat} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-gray-200 py-4">
                <dt className="text-[14px] font-semibold text-gray-900">{cat}</dt>
                <dd className="text-[14.5px] leading-relaxed text-gray-700">{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* EDUCATION & CERTIFICATIONS */}
        <section id="education" aria-labelledby="education-title" className={`${WRAP} pt-16 pb-28`}>
          <SectionHeading id="education-title">Education and certifications</SectionHeading>
          <div className="grid gap-14 md:grid-cols-2">
            <div>
              <h3 className="mb-4 text-[15px] font-semibold text-gray-900">Degrees</h3>
              <ul className="border-t border-gray-200">
                {EDUCATION.map((e) => (
                  <li key={e.degree} className="flex items-baseline justify-between gap-4 border-b border-gray-200 py-4">
                    <span>
                      <span className="block text-[16px] font-semibold text-gray-950">{e.degree}</span>
                      <span className="block text-[14px] text-gray-600">{e.school}</span>
                    </span>
                    <span className="shrink-0 text-[14px] text-gray-600 tnum">{e.year}</span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-10 mb-4 text-[15px] font-semibold text-gray-900">AWS</h3>
              <ul className="border-t border-gray-200">
                {AWS_CERTS.map((c) => (
                  <li key={c.name} className="border-b border-gray-200">
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-4">
                      <Image src={c.img} alt="" width={48} height={48} className="size-12 shrink-0 object-contain" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-[15px] font-semibold text-gray-950 group-hover:underline">
                          {c.name}
                          <ExternalArrow className="size-3.5 shrink-0 text-gray-500" />
                          <NewTab />
                        </span>
                        <span className="block text-[14px] text-gray-600 tnum">{c.issued}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-[15px] font-semibold text-gray-900">Coursework and other certificates</h3>
              <ul className="border-t border-gray-200">
                {OTHER_CERTS.map((c) => (
                  <li key={c.name} className="flex items-baseline justify-between gap-4 border-b border-gray-200 py-3">
                    <span>
                      <span className="block text-[15px] text-gray-950">{c.name}</span>
                      <span className="block text-[13px] text-gray-600">{c.issuer}</span>
                    </span>
                    <span className="shrink-0 text-[13px] text-gray-600 tnum">{c.issued}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" aria-labelledby="contact-title" className="bg-ink py-28">
          <div className={`${WRAP} text-center`}>
            <h2 id="contact-title" className="mb-4 text-[clamp(30px,5vw,48px)] leading-tight font-semibold tracking-[-0.025em] text-white">Let&rsquo;s talk.</h2>
            <p className="mx-auto mb-10 max-w-[30rem] text-[17px] leading-relaxed text-white/75">
              Available for select roles and advisory: product-minded engineering, data platforms and early-stage SaaS.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <EmailLink className={`${BTN_PRIMARY} break-all`} />
              <External href="https://www.linkedin.com/in/dipendra-yadav/" className={BTN_GHOST_DARK}>LinkedIn</External>
              <External href="https://github.com/dipenpratap" className={BTN_GHOST_DARK}>GitHub</External>
              <External href="https://queuella.com" className={BTN_GHOST_DARK}>queuella.com</External>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-[#050a10] py-6">
        <div className={`${WRAP} flex flex-wrap justify-between gap-2 text-[13px] text-white/60`}>
          <span>© {new Date().getFullYear()} Dipendra P. Yadav</span>
          <span>Round Rock, TX</span>
        </div>
      </footer>
    </>
  );
}
