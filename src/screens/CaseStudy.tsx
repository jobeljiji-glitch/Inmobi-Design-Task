import { useThemeColor } from '../demo/useThemeColor'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../ds'
import { QR } from '../data/qr'
import { FlowDiagram } from './case/FlowDiagram'
import {
  CONCEPTS,
  DIRECTIONS,
  GALLERY,
  GUARDRAILS,
  LIMITS,
  LINKS,
  LS1_HEADLINE,
  MOMENT,
  NEXT_TESTS,
  OTHER_DIRECTIONS,
  PERSONA,
  PRICE,
  RESEARCH,
  SOURCES,
  TENSIONS,
} from './case/content'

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
const primaryBtn = `${btn} bg-primary text-on-primary`
const tonalBtn = `${btn} bg-secondary-container text-on-secondary-container`
const outlinedBtn = `${btn} text-primary outline outline-1 -outline-offset-1 outline-outline`
const textLink = 'text-primary underline underline-offset-2'

function TryButton() {
  return (
    <NewTab href={LINKS.prototype} className={primaryBtn}>
      <Icon name="play_arrow" size="m" />
      Try the prototype
      <Icon name="open_in_new" size="s" />
    </NewTab>
  )
}

function PdfButton({ variant = 'tonal' }: { variant?: 'tonal' | 'outlined' }) {
  return (
    <NewTab href={LINKS.pdf} className={variant === 'tonal' ? tonalBtn : outlinedBtn}>
      <Icon name="picture_as_pdf" size="m" />
      Full research and process, PDF
      <Icon name="open_in_new" size="s" />
    </NewTab>
  )
}

function Section({ id, eyebrow, title, children, wide = false }: { id: string; eyebrow: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6 border-t border-outline-variant py-12">
      <div className={wide ? '' : 'max-w-[70ch]'}>
        <p className="type-label-m uppercase tracking-wide text-primary">{eyebrow}</p>
        <h2 id={`${id}-h`} className="type-headline-s mt-2">
          {title}
        </h2>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Prose({ children }: { children: ReactNode }) {
  return <div className="type-body-l max-w-[70ch] space-y-4 text-on-surface">{children}</div>
}

function Qr() {
  const pad = 4
  const n = QR.size + pad * 2
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${n} ${n}`}
      role="img"
      aria-label="QR code that opens the prototype on a phone"
      className="h-[11rem] w-[11rem] shrink-0 rounded-m bg-surface text-on-surface"
      shapeRendering="crispEdges"
    >
      <path d={QR.path} className="fill-current" />
    </svg>
  )
}

const TOC: [string, string][] = [
  ['problem', 'Problem'],
  ['research', 'Research'],
  ['tensions', 'Tensions'],
  ['ideation', 'Direction'],
  ['flow', 'Workflow'],
  ['guardrails', 'Guardrails'],
  ['gallery', 'Screens'],
  ['next', 'Test next'],
  ['try', 'Try it'],
]

/** /#/case: the single submission link. Long scroll outside the phone frame, tokens only, text ≤ 70ch. */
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
    <div className="min-h-full bg-surface text-on-surface">
      <main className="mx-auto max-w-[1120px] px-5 pb-16 pt-10 sm:px-8">
        {/* Header */}
        <header className="max-w-[70ch]">
          <p className="type-label-m uppercase tracking-wide text-on-surface-variant">InMobi / Glance UX case study · Jobel · Nov 2026</p>
          <h1 className="type-display-s mt-3">Glance AI Stylist: one new piece, for the moment</h1>
          <p className="type-body-l mt-4">
            An AI stylist on the Android lock screen that shows Sanjay wearing a real jacket for his cousin's wedding, and takes
            him from "that's me" to "I'll buy it" without turning his family photo into an ad.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <TryButton />
            <PdfButton />
          </div>
          <p className="type-body-m mt-3 text-on-surface-variant">
            The prototype is a clickable Android 16 simulation (360 × 800): no backend, no real payments, no real WhatsApp. The PDF
            is the 46-page appendix with the full research, diagrams and scoring.
          </p>
        </header>

        <nav aria-label="On this page" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }} className="type-label-l inline-flex min-h-touch items-center rounded-full bg-surface-container px-4 hover:bg-surface-container-high">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 1 · Problem, persona, moment */}
        <Section id="problem" eyebrow="1 · The problem" title="Sanjay doesn't shop. A wedding makes him.">
          <Prose>
            <p>
              The brief: a stylist on the lock screen, picked for something in the user's day. The hard part isn't rendering him.
              It's removing the reasons he hesitates (is it worth it, will it fit, what will the family say, will it arrive) at
              the right moment, without taking over the family photo on his lock screen.
            </p>
          </Prose>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-l bg-surface-container-low p-5 outline outline-1 -outline-offset-1 outline-outline-variant">
              <p className="type-label-m flex items-center gap-1 text-primary">
                <Icon name="face" size="s" /> Persona
              </p>
              <h3 className="type-title-l mt-2">{PERSONA.name}</h3>
              <p className="type-body-m mt-1 text-on-surface-variant">{PERSONA.role}</p>
              <ul className="type-body-m mt-3 list-disc space-y-1 pl-5">
                {PERSONA.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </article>
            <article className="rounded-l bg-surface-container-low p-5 outline outline-1 -outline-offset-1 outline-outline-variant">
              <p className="type-label-m flex items-center gap-1 text-primary">
                <Icon name="event" size="s" /> The moment
              </p>
              <h3 className="type-title-l mt-2">Cousin Rohan's wedding, Nashik</h3>
              <p className="type-body-m mt-1 text-on-surface-variant">
                The family drives up on Friday, so anything he buys must arrive by Thu 3 Dec.
              </p>
              <ol className="mt-3 grid grid-cols-2 gap-2">
                {MOMENT.map((m) => (
                  <li key={m.date} className="rounded-m bg-surface px-3 py-2">
                    <span className="type-label-l block tabular-nums">{m.date}</span>
                    <span className="type-body-m text-on-surface-variant">{m.label}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </Section>

        {/* 2 · Research */}
        <Section id="research" eyebrow="2 · Research highlights" title="What the evidence says">
          <Prose>
            <p>Desk research only (no interviews): published data, app reviews and stated assumptions. Full detail in the PDF.</p>
          </Prose>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RESEARCH.map((r) => (
              <article key={r.title} className="flex flex-col rounded-l bg-surface-container p-5">
                <Icon name={r.icon} size="l" className="text-primary" />
                <p className="type-headline-s mt-3">{r.stat}</p>
                <h3 className="type-title-m mt-1">{r.title}</h3>
                <p className="type-body-m mt-2 flex-1">{r.body}</p>
                <p className="type-body-m mt-3 flex flex-wrap items-center gap-x-3">
                  <span className="text-on-surface-variant">Source:</span>
                  {r.sources.map((s) => (
                    <NewTab key={s.href} href={s.href} className={`${textLink} inline-flex min-h-touch items-center`}>
                      {s.label}
                    </NewTab>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </Section>

        {/* 3 · Tensions */}
        <Section id="tensions" eyebrow="3 · Four tensions" title="The side we took on each">
          <ol className="grid gap-4 md:grid-cols-2">
            {TENSIONS.map((t) => (
              <li key={t.id} className="rounded-l bg-surface-container-low p-5 outline outline-1 -outline-offset-1 outline-outline-variant">
                <p className="type-label-m text-primary">Tension {t.id}</p>
                <h3 className="type-title-m mt-1">{t.tension}</h3>
                <p className="type-body-m mt-2 text-on-surface-variant">{t.evidence}</p>
                <p className="type-body-m mt-3 flex gap-2">
                  <Icon name="check_circle" size="m" fill className="mt-px text-success" />
                  <span>
                    <span className="font-semibold">Our side: </span>
                    {t.side}
                  </span>
                </p>
              </li>
            ))}
          </ol>
          <Prose>
            <p className="mt-6">
              Underneath all four: Glance earns when people buy, and Sanjay wants to buy only what he needs. We side with Sanjay.
              Help him spend well, not more. Trust is what brings him back for the next wedding.
            </p>
          </Prose>
        </Section>

        {/* 4 · Ideation */}
        <Section id="ideation" eyebrow="4 · Ideation" title={'Selected: "One new piece, for the moment"'}>
          <Prose>
            <p>
              Eight lock-screen concepts and eight app modules were scored on reading in 2 seconds, insights hit, trust and
              control, going beyond Glance today, and build effort. The lock screen leads with the event and highlights only the
              item he needs ("{LS1_HEADLINE}"); the app settles his doubts in order, and tells him when he doesn't need to buy.
            </p>
          </Prose>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="type-title-m">Lock-screen concepts</h3>
              <ul className="mt-3 divide-y divide-outline-variant rounded-l bg-surface-container-low px-4">
                {CONCEPTS.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 py-3">
                    <span className="type-label-m w-8 shrink-0 text-primary">{c.id}</span>
                    <span className="type-body-m flex-1">{c.name}</span>
                    <span className={`type-label-m flex items-center gap-1 text-right ${c.picked ? 'text-success' : 'text-on-surface-variant'}`}>
                      {c.picked && <Icon name="check" size="s" />}
                      {c.verdict}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="type-title-m">Directions compared</h3>
              <ul className="mt-3 space-y-3">
                {DIRECTIONS.map((d) => (
                  <li
                    key={d.id}
                    className={`rounded-l p-4 ${d.picked ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-low outline outline-1 -outline-offset-1 outline-outline-variant'}`}
                  >
                    <p className="type-title-m flex flex-wrap items-baseline gap-x-2">
                      <span>
                        {d.id} · {d.name}
                      </span>
                      <span className="type-label-m">{d.verdict}</span>
                    </p>
                    <p className="type-body-m mt-1">{d.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* 5 · Workflow + frequency limits */}
        <Section id="flow" eyebrow="5 · Workflow" title="From a calendar event to a retired card" wide>
          <FlowDiagram />
          <div className="mt-10 max-w-[70ch] rounded-l bg-surface-container p-5">
            <h3 className="type-title-m">Frequency limits (A3)</h3>
            <ul className="mt-3 space-y-2">
              {LIMITS.map((l) => (
                <li key={l.text} className="type-body-m flex gap-3">
                  <Icon name={l.icon} size="m" className="mt-px text-primary" />
                  <span>{l.text}</span>
                </li>
              ))}
            </ul>
            <p className="type-body-m mt-3 text-on-surface-variant">
              Enforced in <code>src/logic</code> and unit-tested: "max 1 per day", "max 3 per event; other events do not count",
              "quiet hours 22:00–08:00 block the card". The settings screen states the same limits to him.
            </p>
          </div>
        </Section>

        {/* 6 · Guardrails */}
        <Section id="guardrails" eyebrow="6 · Honesty and privacy guardrails" title="What the build enforces, with tests">
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {GUARDRAILS.map((g) => (
              <li key={g.title} className="flex flex-col rounded-l bg-surface-container-low p-5 outline outline-1 -outline-offset-1 outline-outline-variant">
                <h3 className="type-title-m flex gap-2">
                  <Icon name="shield_person" size="m" className="mt-px text-primary" />
                  {g.title}
                </h3>
                <p className="type-body-m mt-2 flex-1">{g.body}</p>
                <p className="type-label-m mt-3 text-on-surface-variant">Test: {g.test}</p>
              </li>
            ))}
          </ul>
          <Prose>
            <p className="mt-6">
              118 unit tests in <code>src/logic</code> run on every deploy. A scripted QA walk loads all 18 routes at 360 × 800 and
              412 × 915: 0 targets under 48 dp, 0 images without alt text, and the lowest lock-screen text contrast is 6.59 : 1.
            </p>
          </Prose>
        </Section>

        {/* 7 · Gallery */}
        <Section id="gallery" eyebrow="7 · High-fidelity screens" title="Seven screens and the decision behind each" wide>
          <ol className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
            {GALLERY.map((g, i) => (
              <li key={g.id} className="w-[78vw] max-w-[320px] shrink-0 snap-center sm:w-auto sm:max-w-none">
                <figure>
                  <img
                    src={img(`${g.key}.webp`)}
                    srcSet={`${img(`${g.key}-360.webp`)} 360w, ${img(`${g.key}.webp`)} 720w`}
                    sizes="(max-width: 640px) 78vw, 280px"
                    width={360}
                    height={800}
                    alt={g.alt}
                    loading={i < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="h-auto w-full rounded-l bg-surface-container shadow-e1 outline outline-1 -outline-offset-1 outline-outline-variant"
                  />
                  <figcaption className="mt-3">
                    <p className="type-label-m text-primary">{g.id}</p>
                    <p className="type-title-m">{g.title}</p>
                    <p className="type-body-m mt-1">{g.note}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
          <p className="type-body-m text-on-surface-variant sm:hidden">Swipe for all seven screens.</p>
        </Section>

        {/* 8 · Test next */}
        <Section id="next" eyebrow="8 · What I would test next" title="Where this could still be wrong">
          <ol className="max-w-[70ch] space-y-4">
            {NEXT_TESTS.map((t, i) => (
              <li key={t.title} className="flex gap-4">
                <span className="type-title-m flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                  {i + 1}
                </span>
                <div>
                  <h3 className="type-title-m">{t.title}</h3>
                  <p className="type-body-m mt-1">{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* 9 · Try it */}
        <Section id="try" eyebrow="9 · Try the prototype" title="The 90-second happy path">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="max-w-[70ch] flex-1">
              <p className="type-body-l">
                Glance 1 → See the look → Worth it? → Fit → Ask family → vote → Glance 2 → Buy in L → Pay {PRICE.j1} (simulated UPI) →
                Ordered → Glance 3 → after the event.
              </p>
              <p className="type-body-m mt-3 text-on-surface-variant">
                On a laptop the phone sits in a frame with a reviewer panel beside it: jump to any screen, simulate votes and
                switch on each edge state (price changed, sold out in L, cut-off passed, family says try another, hide my photo,
                show me less). On a phone the app fills the screen; tap "Demo" in the status bar for the same panel.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <TryButton />
              </div>
            </div>
            <div className="flex flex-col items-start gap-4 rounded-l bg-surface-container p-4 sm:flex-row sm:items-center">
              <Qr />
              <p className="type-body-m text-on-surface-variant sm:max-w-[14rem]">
                <Icon name="qr_code_2" size="m" className="mb-1 block text-primary" />
                Scan to open it on an Android phone, then Chrome ⋮ → Add to home screen for full screen.
                <span className="mt-2 block break-all">{LINKS.prototypeAbs}</span>
              </p>
            </div>
          </div>
        </Section>

        {/* 10 · Other directions */}
        <Section id="other" eyebrow="10 · Other directions" title="Parked, not dropped">
          <ul className="grid max-w-[70ch] gap-2 sm:grid-cols-2">
            {OTHER_DIRECTIONS.map((o) => (
              <li key={o} className="type-body-m flex gap-2 rounded-m bg-surface-container-low px-4 py-3">
                <Icon name="chevron_right" size="m" className="text-primary" />
                {o}
              </li>
            ))}
          </ul>
        </Section>

        {/* Appendix + sources */}
        <section aria-labelledby="appendix-h" className="border-t border-outline-variant py-12">
          <h2 id="appendix-h" className="type-headline-s">
            Appendix
          </h2>
          <p className="type-body-l mt-3 max-w-[70ch]">
            The full research and process (46 pages, with diagrams): brief, Glance today, competitors, persona, reviews, insights,
            journey, ideation, scoring, guardrails and the detailed workflow.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <PdfButton variant="outlined" />
            <NewTab href={LINKS.repo} className={outlinedBtn}>
              <Icon name="link" size="m" />
              Source code
            </NewTab>
          </div>
          <h3 className="type-title-m mt-10">Sources</h3>
          <ul className="type-body-m mt-2 grid gap-x-6 sm:grid-cols-2">
            {SOURCES.map((s) => (
              <li key={s.href}>
                <NewTab href={s.href} className={`${textLink} inline-flex min-h-touch items-center`}>
                  {s.label}
                </NewTab>
              </li>
            ))}
          </ul>
          <p className="type-body-m mt-4 max-w-[70ch] text-on-surface-variant">
            Academic: Oliver (1980); Awad & Krishnan (2006); Iyengar & Lepper (2000); Eiband et al. (CHI 2017); Pielot et al.
            (MobileHCI 2014); Mehrotra et al. (CHI 2016); Mathur et al. (CSCW 2019); Norton, Mochon & Ariely (2012); Park & Kim
            (2024); Case, Calm Technology (2015); WCAG 2.2; Material 3.
          </p>
          <p className="type-body-m mt-6 max-w-[70ch] text-on-surface-variant">
            No Glance, Myntra, WhatsApp, UPI or Fabindia artwork is used; names appear as text only. Product photos are retailer
            packshots, used for this case study only. Renders of Sanjay are AI-generated stand-ins.
          </p>
          <Link to="/" className={`type-label-l mt-6 inline-flex min-h-touch items-center gap-2 ${textLink}`}>
            <Icon name="tune" size="m" />
            Reviewer start (jump list and edge states)
          </Link>
        </section>
      </main>
    </div>
  )
}

