import look from '../../data/look.json'
import { formatINR } from '../../logic/money'
import type { IconName } from '../../ds'

/**
 * /#/case text (step 12: short, image-led, ≤ 700 words of body). Prices come from look.json so the page can't drift
 * from the build. The long version (research, tensions, scoring, full workflow) lives in the 46-page research PDF.
 */
const p = Object.fromEntries(look.products.map((x) => [x.id, x.price])) as Record<'j1' | 'j2' | 'j3', number>
export const PRICE = { j1: formatINR(p.j1), r1: formatINR(look.valueAlternative.price) }

/** `npm test` total at the time of writing (src/logic, Vitest). Update with the suite. */
export const TEST_COUNT = 131

const base = import.meta.env.BASE_URL
export const LINKS = {
  prototype: `${base}#/`,
  prototypeAbs: 'https://jobeljiji-glitch.github.io/Inmobi-Design-Task/#/',
  casePdf: `${base}docs/glance-ai-stylist-case-study.pdf`,
  researchPdf: `${base}docs/glance-ai-stylist-research.pdf`,
  repo: 'https://github.com/jobeljiji-glitch/Inmobi-Design-Task',
}

export const IDEA = 'Borrow the lock screen for one real moment, then give it back.'
export const SUMMARY =
  "An AI stylist on the Android lock screen that helps Sanjay buy one jacket for his cousin's wedding, then steps aside."

export type Phone = { key: string; label: string; alt: string }

export const HOOK: Phone[] = [
  {
    key: 'ls1',
    label: 'The card',
    alt: 'Lock screen, Saturday 28 November, 7:42. Sanjay in a maroon Nehru jacket over a cream kurta at a lit-up sangeet. A small card at the bottom: "Styled by Glance AI · Sat 5 – Sun 6 Dec", "Wedding next weekend: add a jacket", button See the look.',
  },
  {
    key: 'a1',
    label: 'The look',
    alt: `Look hub for Rohan's wedding: the render labelled "Preview, not a photo", a tag "New · ${PRICE.j1}" on the jacket, three jacket thumbnails and a More on Myntra tile, chips Worth it?, Fit: L and Why this, and buttons Buy and Ask family.`,
  },
  {
    key: 'a4',
    label: 'Ordered',
    alt: 'Ordered: "Arrives Wed 2 Dec", Maroon Nehru jacket, sold and delivered by Myntra, a preview of the Sunday look, and notes that the lock screen goes back to his photo after the wedding and that he will be reminded on Saturday at 5 pm.',
  },
]

export const PROBLEM = [
  'Glance can already show you in new clothes, but on the lock screen that reads as an ad over your family photo.',
  'Sanjay doesn\'t browse: a date makes him shop, and "is it worth it?" is what stops him.',
  'The job is to answer his doubts at the right moment without taking over his screen.',
]

export const PERSONA = { name: 'Sanjay, 35, Pune', detail: 'Accounts lead · size L · asks "is it worth it?"' }
export const MOMENT = { name: "Cousin Rohan's wedding, Nashik", detail: 'Sangeet Sat 5 Dec · leaves Fri · order by Tue' }

export type Source = { label: string; href: string }
export const INSIGHTS: { stat: string; text: string; source: Source }[] = [
  {
    stat: '27 %',
    text: "of Glance's lock-screen users are 35 or older: Sanjay's quarter, where it meets the men's ethnic-wear core.",
    source: { label: 'YourStory', href: 'https://yourstory.com/2024/03/inmobi-glance-lock-screen-235m-active-users-2023-ipl-world-cup' },
  },
  {
    stat: '4.4 ★',
    text: 'from about 5.2K Play Store reviews, yet the written ones are about renders that aren\'t you: "distorted", the wrong weight.',
    source: { label: 'Play Store', href: 'https://play.google.com/store/apps/details?id=com.glance.ai' },
  },
  {
    stat: '71 %',
    text: "of Indians don't want ads on their lock screen. A stylist there has to be opt-in and clearly not an ad.",
    source: { label: 'YouGov', href: 'https://yougov.com/articles/44673-do-consumers-want-see-ads-their-phones-lock-screen' },
  },
]

export const PRINCIPLES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'event', title: 'Moment over product', text: 'Start from his calendar, not the catalogue. No event, no card.' },
  { icon: 'visibility', title: 'Honest over flattering', text: 'No slimming, "Preview, not a photo", and a cheaper rival next to ours.' },
  { icon: 'lock', title: 'His screen, his rules', text: 'No notifications, one card a day, Undo on every dismiss, gone after the wedding.' },
]

export const FLOW: { icon: IconName; label: string }[] = [
  { icon: 'event', label: 'Wedding in his calendar' },
  { icon: 'wallpaper', label: 'One small card' },
  { icon: 'checkroom', label: 'The look, doubts answered' },
  { icon: 'how_to_vote', label: 'Family votes by link' },
  { icon: 'shopping_bag', label: 'Buy in L (UPI)' },
  { icon: 'event_busy', label: 'Card retires' },
]

export const BEFORE_AFTER = {
  before: { key: 'before-ls1', alt: 'Before: the step-10 lock screen. A large centred clock and a tall card over his chest: eyebrow, a two-line headline, a supporting line, a See the look button, Not now and a menu.' },
  after: { key: 'ls1', alt: HOOK[0].alt },
  why: 'The first card hid the outfit it was selling. Now the clock moves aside and one line and one button sit low, so the jacket is the message; Not now and options moved to swipe and long-press, each with Undo.',
}

export const DECISIONS: { title: string; text: string; shots: Phone[] }[] = [
  {
    title: 'Worth it? names a cheaper rival and our commission',
    text: `${PRICE.j1} is the lowest price we found today, a ${PRICE.r1} option sits beside it, and the sheet says Glance earns a commission. Naming the cheaper choice is what makes "worth it" believable.`,
    shots: [
      {
        key: 'a1w',
        label: 'Worth it?',
        alt: `Worth it? sheet: ${PRICE.j1}, the lowest price found today; price steady for 30 days with an illustrative line; a ${PRICE.r1} option; and the commission disclosure.`,
      },
    ],
  },
  {
    title: 'The family votes by link, and he sees counts only',
    text: 'Priya and Meera vote on a web page from a WhatsApp link, no app needed. Glance 2 says "Family says yes" only when most of the whole family did; who voted stays inside the app, and there is no price on the lock screen.',
    shots: [
      {
        key: 'w1',
        label: 'Vote page',
        alt: `Family vote page on the web: "Sanjay asks: Jacket for the sangeet?", the preview of Sanjay in the jacket labelled Preview, not a photo, "Maroon cotton Nehru jacket · ${PRICE.j1}", buttons Looks good and Try another, "0 of 3 voted" and "No app or login needed".`,
      },
      {
        key: 'ls2',
        label: 'Mon 6:58 pm',
        alt: 'Lock screen, Monday 30 November, 6:58. A small card: "Styled by Glance AI · Sangeet · Sat 5 Dec", "Family says yes", button Buy in L. No names, no price.',
      },
    ],
  },
  {
    title: 'The card retires after the event',
    text: 'On Monday the card is gone and his family photo is all that is left. At most three cards for the whole wedding.',
    shots: [
      {
        key: 'ls0',
        label: 'Mon 7 Dec',
        alt: 'Lock screen, Monday 7 December, 8:15: only his family photo of Priya and their daughter on a beach at sunset. No Glance card.',
      },
    ],
  },
]

export const DECISION_COMMERCE = {
  title: 'Glance styles, the retailer sells',
  text: 'No search, three jackets: one moment, a man who avoids shopping, less choice overload; Glance is not a marketplace. Myntra is merchant of record: his linked account, UPI intent, or a hand-off to the Myntra app.',
  shot: {
    key: 'a3',
    label: 'Checkout',
    alt: `Checkout: "Arrives Wed 2 Dec · before you leave on Fri", Maroon Nehru jacket in L at ${PRICE.j1}, "Already yours: cream kurta, tan mojaris", "Ordering from your Myntra account · Home, Pune", the reminder switch, "Sold & delivered by Myntra", Pay ${PRICE.j1} via UPI and the link "Prefer the Myntra app? Continue there".`,
  } as Phone,
}

/** The brief's four questions, one line each. */
export const FOUR_QUESTIONS: { q: string; a: string }[] = [
  {
    q: 'Why hand over a photo?',
    a: 'Value comes first and the photo is optional: photo, calendar and orders are three separate permissions.',
  },
  {
    q: "Doesn't look like me, or flatters?",
    a: `No slimming, every render says "Preview, not a photo", and "Doesn't look like me?" retires it.`,
  },
  {
    q: 'A public lock screen?',
    a: 'His rules: no names or prices, Hide my photo, and the card retires after the event.',
  },
  {
    q: 'Taste without sameness?',
    a: 'It learns from orders he kept, swaps he picks, family votes and "Fewer like this"; one safe pick plus one step further, never a feed.',
  },
]

export const PARKED = 'Parked: price hold until the event, rental, wardrobe import, iOS.'

export const GUARDRAILS = [
  'No notifications',
  '1 card a day',
  'Quiet hours 10 pm – 8 am',
  'No names or prices on the lock screen',
  'Majority rule for "yes"',
  'Simulated UPI, re-checked before Pay',
]

export const NEXT_TESTS = [
  'A 5-second test of the card with five Sanjays: can they name the wedding and the jacket, and say nothing happens until they tap? Did it feel like an ad?',
  'Opt-in to self-imagery: how many share a photo, and does the outfit-only mode ("Hide my photo") convert as well?',
  'A real mid-range Galaxy M on 4G: hero load time, gesture-bar overlap and the unlock animation.',
]

export const SOURCES: Source[] = [
  { label: 'YourStory: Glance lock-screen trends 2024', href: 'https://yourstory.com/2024/03/inmobi-glance-lock-screen-235m-active-users-2023-ipl-world-cup' },
  { label: 'Play Store: Glance AI', href: 'https://play.google.com/store/apps/details?id=com.glance.ai' },
  { label: 'YouGov: lock-screen ads', href: 'https://yougov.com/articles/44673-do-consumers-want-see-ads-their-phones-lock-screen' },
  { label: 'Counterpoint: Glance price band', href: 'https://counterpointresearch.com/?p=969379' },
  { label: 'Digital Terminal: Flipkart ethnic wear', href: 'https://digitalterminal.in/amp/story/e-commerce/flipkart-fashion-crosses-6-million-ethnic-wear-shoppers' },
  { label: 'Business Standard: Glance AI on Samsung US', href: 'https://www.business-standard.com/companies/news/glance-ai-launches-on-samsung-us-powered-by-google-imagen4-125060401190_1.html' },
]
