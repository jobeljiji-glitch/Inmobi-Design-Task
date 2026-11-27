import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { copy } from '../data/copy'
import look from '../data/look.json'
import {
  Avatar,
  BottomSheet,
  Button,
  Checkbox,
  Chip,
  GestureBar,
  GlanceCard,
  Icon,
  IconButton,
  InfoRow,
  LockClock,
  Segmented,
  Snackbar,
  StatusBar,
  Switch,
  TopAppBar,
} from '../ds'
import { LAZY_LOAD, SIZES, renderSrc } from './shared/images'
import { useThemeColor } from '../demo/useThemeColor'

const HERO = renderSrc('03-sangeet-j1')

const swatches = [
  'bg-primary',
  'bg-accent',
  'bg-surface',
  'bg-surface-container-low',
  'bg-surface-container',
  'bg-surface-container-high',
  'bg-on-surface-variant',
  'bg-outline',
  'bg-outline-variant',
  'bg-inverse-surface',
  'bg-inverse-primary',
  'bg-success',
  'bg-error',
]

const types = [
  ['type-title-l', 'Headline 22/28 medium (one per screen)'],
  ['type-price', 'Price 18/24 medium · ₹1,699'],
  ['type-title-m', 'Title 16/22 medium'],
  ['type-body-m', 'Body 14/20'],
  ['type-label-l', 'Button 14/20 medium'],
  ['type-label-m', 'Label 12/16 medium'],
  ['type-caption', 'Caption 11/14'],
  ['type-card-headline', 'Lock card headline 15/20 medium'],
] as const

function Section({ id, title, children, dark = false }: { id: string; title: string; children: ReactNode; dark?: boolean }) {
  return (
    <section aria-labelledby={id} className={`py-6 ${dark ? '' : 'px-4'}`}>
      <h2 id={id} className={`type-title-m text-on-surface ${dark ? 'px-4' : ''}`}>
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return <p className="type-label-m mt-2 text-on-surface-variant">{children}</p>
}

/** The lock-screen photo with the kit's scrims, used behind every lock-surface sample. Decorative here, so alt="". */
function LockBackdrop({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden bg-device-screen ${className}`}>
      <img
        {...HERO}
        sizes={SIZES.screen}
        {...LAZY_LOAD}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_38%]"
      />
      <div className="absolute inset-0 -z-10 bg-lock-scrim-top" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-lock-scrim-bottom" aria-hidden="true" />
      {children}
    </div>
  )
}

export function DesignSystem() {
  useThemeColor('theme-app')
  const [menu, setMenu] = useState(false)
  const [worth, setWorth] = useState(false)
  const [snack, setSnack] = useState(true)
  const [occasion, setOccasion] = useState<(typeof copy.a1.toggle)[number]>('Sangeet')
  const [remind, setRemind] = useState(true)
  const [share, setShare] = useState(false)
  const [hide, setHide] = useState(false)
  const [quiet, setQuiet] = useState(true)
  const [chip, setChip] = useState(true)

  return (
    <div className="min-h-full bg-surface text-on-surface">
      <div className="mx-auto max-w-[26rem] pb-16">
        <header className="px-4 pt-8">
          <p className="type-label-m text-on-surface-variant">Glance AI Stylist · quiet editorial (step 11)</p>
          <h1 className="type-display-s mt-2">Design system</h1>
          <p className="type-body-m mt-2 text-on-surface-variant">
            Every component in src/ds, in each state. Tokens only; type and spacing in rem.
          </p>
          <Link to="/" className="type-label-l mt-2 inline-flex min-h-touch items-center text-primary">
            Reviewer start
          </Link>
        </header>

        <Section id="ds-colour" title="Colour roles">
          <div className="grid grid-cols-4 gap-3">
            {swatches.map((c) => (
              <div key={c} className="flex flex-col items-center gap-1">
                <div className={`h-12 w-12 rounded-m outline outline-1 outline-outline-variant ${c}`} />
                <span className="type-label-m break-all text-center text-on-surface-variant">{c.replace('bg-', '')}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="ds-type" title="Type · Roboto Flex">
          <ul className="flex flex-col gap-2">
            {types.map(([cls, name]) => (
              <li key={cls} className={cls}>
                {name}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="ds-lock" title="Lock screen · LS1 (full 360 × 800)" dark>
          <LockBackdrop className="flex min-h-[800px] flex-col">
            <StatusBar tone="light" hideTime className="relative" />
            <LockClock date="Sat, 28 Nov" time="7:42" className="mt-8" />
            <div className="flex-1" />
            <GlanceCard
              className="mx-4"
              eyebrow={copy.ls1.eyebrow}
              headline={copy.ls1.headline}
              sub={copy.ls1.sub}
              primary={{ label: copy.ls1.cta }}
              dismiss={{ label: copy.ls1.dismiss, onClick: () => setSnack(true) }}
              onMore={() => setMenu(true)}
            />
            <div className="h-12" />
            <GestureBar tone="light" className="relative" />
          </LockBackdrop>
          <p className="type-label-m mt-2 px-4 text-on-surface-variant">
            ⋮ or a 500 ms long-press opens the menu sheet. "Not now" shows the Undo snackbar.
          </p>
        </Section>

        <Section id="ds-cards" title="Glance card · LS2, LS3" dark>
          <div className="flex flex-col gap-4">
            <LockBackdrop className="px-4 py-6">
              <GlanceCard
                eyebrow={copy.ls2.eyebrow}
                headline={copy.ls2.headline}
                sub={copy.ls2.sub}
                primary={{ label: copy.ls2.cta }}
                dismiss={{ label: copy.ls1.dismiss }}
                onMore={() => setMenu(true)}
              />
            </LockBackdrop>
            <LockBackdrop className="px-4 py-6">
              <GlanceCard
                eyebrow={copy.ls3.eyebrow}
                headline={copy.ls3.headline}
                sub={copy.ls3.sub}
                primary={{ label: copy.ls3.cta }}
                dismiss={{ label: copy.lockExtra.ls3Dismiss }}
              />
            </LockBackdrop>
          </div>
        </Section>

        <Section id="ds-lock-controls" title="Lock surface · buttons, chip" dark>
          <LockBackdrop className="px-4 py-6">
            <Chip variant="lock" icon="auto_awesome" label={copy.lock.label} />
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-lock-card-border bg-lock-card-bg p-5 backdrop-blur-[24px] backdrop-saturate-[1.2]">
            <Button surface="lock">Filled</Button>
            <Button surface="lock" variant="tonal">
              Tonal
            </Button>
            <Button surface="lock" variant="outlined">
              Outlined
            </Button>
            <Button surface="lock" variant="text">
              Text
            </Button>
            <Button surface="lock" disabled>
              Disabled
            </Button>
            <IconButton surface="lock" icon="fingerprint" aria-label="Unlock" />
            </div>
          </LockBackdrop>
        </Section>

        <Section id="ds-bars" title="Status bar, top app bar, gesture bar (app)" dark>
          <div className="bg-surface outline outline-1 outline-outline-variant">
            <StatusBar tone="dark" className="relative" />
            <TopAppBar title={copy.a1.title} subtitle={copy.a1.dates} onBack={() => {}} onOverflow={() => setMenu(true)} />
            <TopAppBar title={copy.a3.title} onBack={() => {}} />
            <GestureBar tone="dark" className="relative" />
          </div>
        </Section>

        <Section id="ds-buttons" title="Buttons (app)">
          <div className="flex flex-wrap gap-2">
            <Button>Filled</Button>
            <Button variant="tonal">Tonal</Button>
            <Button variant="outlined">Outlined</Button>
            <Button variant="text">Text</Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button icon="group">{copy.a1.cta}</Button>
            <Button variant="outlined" icon="shopping_bag">
              {copy.a1.secondary}
            </Button>
            <Button disabled>Disabled</Button>
            <Button variant="outlined" disabled>
              Disabled
            </Button>
          </div>
          <Button fullWidth className="mt-2" icon="lock">
            {copy.a3.cta}
          </Button>
          <div className="mt-2 flex gap-2">
            <IconButton icon="arrow_back" aria-label="Back" />
            <IconButton icon="more_vert" aria-label="More options" />
            <IconButton icon="close" aria-label="Close" disabled />
          </div>
        </Section>

        <Section id="ds-chips" title="Chips (icon + label)">
          <div className="flex flex-wrap items-center gap-2">
            <Chip icon="add" label={copy.a1.tag.new} />
            <Chip variant="outlined" icon="check" label={copy.a1.tag.yours} />
            <Chip
              variant={chip ? 'tonal' : 'outlined'}
              icon={chip ? 'check' : 'add'}
              label="Interactive"
              selected={chip}
              onClick={() => setChip((v) => !v)}
            />
          </div>
        </Section>

        <Section id="ds-seg" title="Segmented and radio list">
          <Segmented label="Occasion" options={copy.a1.toggle} value={occasion} onChange={setOccasion} className="w-48" />
          <Caption>{occasion === 'Sangeet' ? copy.a1.why.sangeet : copy.a1.why.wedding}</Caption>
        </Section>

        <Section id="ds-rows" title="Info rows" dark>
          <InfoRow icon="savings" title={copy.a1.row.worth} onClick={() => setWorth(true)} />
          <InfoRow icon="straighten" title={copy.a1.row.fit} onClick={() => {}} />
          <InfoRow icon="local_shipping" title={copy.a3.delivery} sub={copy.a3.seller} />
          <InfoRow icon="checkroom" title={copy.a3.owned} trailing={<Chip variant="outlined" icon="check" label={copy.a1.tag.yours} />} />
        </Section>

        <Section id="ds-controls" title="Checkbox, switch">
          <Checkbox label={copy.a3.remind} checked={remind} onChange={setRemind} />
          <Checkbox label="Unchecked" checked={share} onChange={setShare} />
          <Checkbox label="Disabled" checked onChange={() => {}} disabled />
          <Switch label={copy.a5.hide} checked={hide} onChange={setHide} />
          <Switch label={copy.a5.quiet} checked={quiet} onChange={setQuiet} />
          <Switch label="Disabled" checked={false} onChange={() => {}} disabled />
        </Section>

        <Section id="ds-avatars" title="Avatars">
          <div className="flex items-center gap-3">
            {look.family.map((f) => (
              <Avatar key={f.id} name={f.name} />
            ))}
            <Avatar name={look.user.name} size="l" />
          </div>
        </Section>

        <Section id="ds-snack" title="Snackbar with Undo">
          <Snackbar
            open={snack}
            message={copy.longpress.undoMessage}
            actionLabel={copy.longpress.undoAction}
            onAction={() => setSnack(false)}
          />
          {!snack && (
            <Button variant="outlined" onClick={() => setSnack(true)}>
              Show snackbar
            </Button>
          )}
        </Section>

        <Section id="ds-sheets" title="Bottom sheets">
          <div className="flex flex-wrap gap-2">
            <Button variant="tonal" icon="more_vert" onClick={() => setMenu(true)}>
              {copy.longpress.title}
            </Button>
            <Button variant="tonal" icon="savings" onClick={() => setWorth(true)}>
              {copy.worth.title}
            </Button>
          </div>
          <Caption>Close: tap the scrim, press Esc, or swipe the handle down. Focus is trapped while open.</Caption>
        </Section>
      </div>

      <BottomSheet open={menu} onClose={() => setMenu(false)} title={copy.longpress.title}>
        <ul className="-mx-4">
          {copy.longpress.items.map((item, i) => (
            <li key={item}>
              <InfoRow
                icon={(['schedule', 'event_busy', 'thumb_down', 'visibility_off'] as const)[i]}
                title={item}
                trailing={<span />}
                onClick={() => {
                  setMenu(false)
                  setSnack(true)
                }}
              />
            </li>
          ))}
        </ul>
      </BottomSheet>

      <BottomSheet open={worth} onClose={() => setWorth(false)} title={copy.worth.title}>
        <div className="-mx-4">
          <InfoRow icon="sell" title={copy.worth.price} sub={copy.worth.priceSub} />
          <InfoRow icon="event" title={copy.worth.looks} sub={copy.worth.looksSub} />
          <InfoRow icon="trending_flat" title={copy.worth.trend} sub={copy.worth.trendSub} />
          <InfoRow icon="compare_arrows" title={copy.worth.alt} sub={copy.worth.altSub} />
        </div>
        <p className="type-body-m mt-2 flex gap-2 rounded-m bg-surface-container p-3 text-on-surface-variant">
          <Icon name="info" size="m" className="shrink-0" />
          {copy.worth.disclosure}
        </p>
        <Button fullWidth className="mt-4" onClick={() => setWorth(false)}>
          {copy.worth.ok}
        </Button>
      </BottomSheet>
    </div>
  )
}
