import { useThemeColor } from '../demo/useThemeColor'
import { Fragment, useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../ds'
import { QR } from '../data/qr'
import {
  BEFORE_AFTER,
  DECISION_COMMERCE,
  DECISIONS,
  FLOW,
  FOUR_QUESTIONS,
  GUARDRAILS,
  HOOK,
  IDEA,
  INSIGHTS,
  LINKS,
  MOMENT,
  NEXT_TESTS,
  PARKED,
  PERSONA,
  PRINCIPLES,
  PROBLEM,
  SOURCES,
  SUMMARY,
  TEST_COUNT,
  type Phone,
} from './case/content'

const ALL_DECISIONS = [...DECISIONS, { title: DECISION_COMMERCE.title, text: DECISION_COMMERCE.text, shots: [DECISION_COMMERCE.shot] }]

const img = (key: string) => `${import.meta.env.BASE_URL}img/case/${key}`

/** Every link off this page opens in a new tab, so the case study stays open behind the prototype. */
function NewTab({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

const btn = 'type-label-l inline-flex min-h-touch items-center gap-2 rounded-full px-6 py-3'
const textLink = 'text-primary underline underline-offset-2'

function Buttons() {
  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <NewTab href={LINKS.prototype} className={`${btn} bg-primary text-on-primary`}>
        <Icon name="play_arrow" size="m" />
        Try the prototype
      </NewTab>
      <NewTab href={LINKS.casePdf} className={`${btn} text-primary outline outline-1 -outline-offset-1 outline-outline`}>
        <Icon name="picture_as_pdf" size="m" />
        2-page PDF
      </NewTab>
    </div>
  )
}

/** A phone screenshot (360 × 800 capture), with a small label under it. */
function Shot({ s, eager = false, className = '' }: { s: Phone; eager?: boolean; className?: string }) {
  return (
    <figure className={`min-w-0 ${className}`}>
      <img
        src={img(`${s.key}.webp`)}
        srcSet={`${img(`${s.key}-360.webp`)} 360w, ${img(`${s.key}.webp`)} 720w`}
        sizes="(max-width: 640px) 30vw, 200px"
        width={360}
        height={800}
        alt={s.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-auto w-full rounded-m bg-surface-container shadow-e1 outline outline-1 -outline-offset-1 outline-outline-variant"
      />
      <figcaption className="type-label-m mt-2 text-center font-normal text-on-surface-variant">{s.label}</figcaption>
    </figure>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`border-t border-outline-variant py-10 print:py-4 ${id === 'decisions' ? 'print:break-before-page print:border-t-0 print:pt-0' : ''}`}>
      <h2 id={`${id}-h`} className="type-headline-s">
        {title}
      </h2>
      <div className="mt-5 print:mt-3">{children}</div>
    </section>
  )
}

function Qr() {
  const pad = 4
  const n = QR.size + pad * 2
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${n} ${n}`}
      role="img"
      aria-label="QR code that opens the prototype on a phone"
      className="h-[8.5rem] w-[8.5rem] shrink-0 rounded-m bg-surface text-on-surface print:h-[5.5rem] print:w-[5.5rem]"
      shapeRendering="crispEdges"
    >
      <path d={QR.path} className="fill-current" />
    </svg>
  )
}

/** /#/case: a 3-minute, image-led read (step 12). The print stylesheet turns it into the 2-page PDF. */
export function CaseStudy() {
  useThemeColor('theme-app')
  useEffect(() => {
    const prev = document.title
    document.title = 'Glance AI Stylist · Case study'
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <div className="case-page min-h-full bg-surface text-on-surface">
      <main className="mx-auto max-w-[1040px] px-5 pb-12 pt-10 sm:px-8 print:max-w-none print:p-0">
        {/* 1 · Hook */}
        <header className="grid items-center gap-8 pb-10 sm:grid-cols-[1fr_minmax(0,1.1fr)] print:gap-6 print:pb-5">
          <div>
            <p className="type-label-m uppercase tracking-wide text-on-surface-variant">InMobi / Glance UX case study · Jobel · Nov 2026</p>
            <h1 className="type-display-s mt-3 text-[2rem] leading-[2.5rem] sm:text-[2.75rem] sm:leading-[3.25rem]">Glance AI Stylist</h1>
            <p className="type-title-l mt-3 text-primary">{IDEA}</p>
            <p className="type-body-l mt-3">{SUMMARY}</p>
            <div className="mt-6">
              <Buttons />
            </div>
            <p className="type-body-m mt-3 hidden text-on-surface-variant print:block">
              Prototype: {LINKS.prototypeAbs}
            </p>
          </div>
          <ol aria-label="The story in three screens" className="grid grid-cols-3 items-start gap-3 print:mx-auto print:max-w-[19rem]">
            {HOOK.map((s) => (
              <li key={s.key}>
                <Shot s={s} eager />
              </li>
            ))}
          </ol>
        </header>

        {/* 2 · Problem */}
        <Section id="problem" title="The problem">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1.6fr)_1fr]">
            <p className="type-body-l max-w-[62ch]">{PROBLEM.join(' ')}</p>
            <ul className="flex flex-col gap-2">
              {[
                { icon: 'face' as const, ...PERSONA },
                { icon: 'event' as const, ...MOMENT },
              ].map((c) => (
                <li key={c.name} className="flex items-center gap-3 rounded-l bg-surface-container-low px-4 py-3 outline outline-1 -outline-offset-1 outline-outline-variant">
                  <Icon name={c.icon} size="m" className="shrink-0 text-primary" />
                  <span>
                    <span className="type-title-m block">{c.name}</span>
                    <span className="type-body-m text-on-surface-variant">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* 3 · Insights */}
        <Section id="found" title="What I found">
          <ol className="grid gap-4 sm:grid-cols-3">
            {INSIGHTS.map((i) => (
              <li key={i.stat} className="rounded-l bg-surface-container p-4">
                <p className="type-headline-s text-primary">{i.stat}</p>
                <p className="type-body-m mt-1">{i.text}</p>
                <NewTab href={i.source.href} className={`type-label-m ${textLink} mt-1 inline-flex min-h-touch items-center print:min-h-0`}>
                  {i.source.label}
                </NewTab>
              </li>
            ))}
          </ol>
        </Section>

        {/* 4 · Approach */}
        <Section id="approach" title="The approach">
          <ul className="grid gap-4 sm:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="flex gap-3">
                <Icon name={p.icon} size="m" className="mt-px shrink-0 text-primary" />
                <p className="type-body-m">
                  <span className="type-title-m block">{p.title}</span>
                  {p.text}
                </p>
              </li>
            ))}
          </ul>
          <ol aria-label="The flow in six steps" className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6 print:mt-3 print:break-inside-avoid">
            {FLOW.map((f, i) => (
              <li key={f.label} className="relative flex flex-col items-center gap-1 rounded-m bg-surface-container-low px-2 py-3 text-center">
                <span className="type-label-m text-on-surface-variant">{i + 1}</span>
                <Icon name={f.icon} size="m" className="text-primary" />
                <span className="type-label-m">{f.label}</span>
              </li>
            ))}
          </ol>
        </Section>

        {/* 4b · The brief's four questions, one line each */}
        <Section id="brief" title="The brief's four questions">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 print:gap-y-2">
            {FOUR_QUESTIONS.map((f) => (
              <div key={f.q}>
                <dt className="type-title-m">{f.q}</dt>
                <dd className="type-body-m">{f.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* 5 · Key decisions */}
        <Section id="decisions" title="Key decisions">
          <article className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] print:break-inside-avoid">
            <div className="grid max-w-[20rem] grid-cols-2 gap-3 print:max-w-[9rem]">
              <Shot s={{ ...BEFORE_AFTER.before, label: 'Before' }} />
              <Shot s={{ ...BEFORE_AFTER.after, label: 'After' }} />
            </div>
            <div>
              <h3 className="type-title-l">A small card that shows the outfit</h3>
              <p className="type-body-m mt-2 max-w-[52ch]">{BEFORE_AFTER.why}</p>
            </div>
          </article>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 print:mt-5 print:grid-cols-4">
            {ALL_DECISIONS.map((d) => (
              <article key={d.title} className="flex flex-col print:break-inside-avoid">
                <div className="grid grid-cols-2 gap-3 print:max-w-[10rem]">
                  {d.shots.map((s) => (
                    <Shot key={s.key} s={s} />
                  ))}
                </div>
                <h3 className="type-title-m mt-3">{d.title}</h3>
                <p className="type-body-m mt-1">{d.text}</p>
              </article>
            ))}
          </div>
        </Section>

        {/* 6 · Guardrails */}
        <Section id="guardrails" title="Guardrails, built in">
          <ul className="flex flex-wrap gap-2">
            {GUARDRAILS.map((g) => (
              <li key={g} className="type-label-l inline-flex min-h-8 items-center gap-1 rounded-full bg-secondary-container px-3 text-on-secondary-container">
                <Icon name="check" size="s" />
                {g}
              </li>
            ))}
          </ul>
          <p className="type-body-m mt-3 text-on-surface-variant">
            {TEST_COUNT} unit tests in <code>src/logic</code> enforce these on every deploy.
          </p>
        </Section>

        {/* 7 · Next */}
        <Section id="next" title="What I'd test next">
          <ul className="type-body-m max-w-[70ch] list-disc space-y-2 pl-5">
            {NEXT_TESTS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        {/* 8 · Try it */}
        <Section id="try" title="Try it">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Qr />
            <div>
              <p className="type-body-m max-w-[56ch]">
                The 90-second path: card → look → get opinions → vote → buy → ordered. On a laptop a reviewer panel sits beside the
                phone; on a phone, open it from the tab on the right edge.
              </p>
              <p className="type-body-m mt-1 break-all text-on-surface-variant">{LINKS.prototypeAbs}</p>
              <div className="mt-4">
                <Buttons />
              </div>
            </div>
          </div>
        </Section>

        <p className="type-body-m text-on-surface-variant">{PARKED}</p>

        {/* Footer: appendix + sources, de-emphasised */}
        <footer className="type-body-m border-t border-outline-variant pt-6 text-on-surface-variant print:pt-3">
          <p className="flex flex-wrap items-center gap-x-4">
            <NewTab href={LINKS.researchPdf} className={`${textLink} inline-flex min-h-touch items-center gap-1 print:min-h-0`}>
              Full research (46 pages)
            </NewTab>
            <NewTab href={LINKS.repo} className={`${textLink} inline-flex min-h-touch items-center print:min-h-0`}>
              Source code
            </NewTab>
            <Link to="/" className={`${textLink} inline-flex min-h-touch items-center print:hidden`}>
              Reviewer start
            </Link>
          </p>
          <p className="mt-2">
            Sources:{' '}
            {SOURCES.map((s, i) => (
              <Fragment key={s.href}>
                {i > 0 && ' · '}
                <NewTab href={s.href} className={textLink}>
                  {s.label}
                </NewTab>
              </Fragment>
            ))}
          </p>
          <p className="mt-2">
            No Glance, Myntra, WhatsApp, UPI or Fabindia artwork; names appear as text only. Product photos are retailer packshots,
            used for this case study only. Renders of Sanjay are AI-generated stand-ins.
          </p>
        </footer>
      </main>
    </div>
  )
}
