import look from '../../data/look.json'
import { copy } from '../../data/copy'
import { formatINR } from '../../logic/money'
import type { IconName } from '../../ds'

/**
 * Case-study text (/#/case). Facts come from BUILD_KIT §1, §2, §13, §14, decisions.md and qa-report.md;
 * prices and lock copy are read from look.json / copy.ts so the page can't drift from the build.
 */
const p = Object.fromEntries(look.products.map((x) => [x.id, x.price])) as Record<'j1' | 'j2' | 'j3', number>
export const PRICE = {
  j1: formatINR(p.j1),
  j2: formatINR(p.j2),
  j3: formatINR(p.j3),
  r1: formatINR(look.valueAlternative.price),
}
export const LS1_HEADLINE = copy.ls1.headline
export const STYLED_BY = copy.lock.label

const base = import.meta.env.BASE_URL
export const LINKS = {
  prototype: `${base}#/`,
  prototypeAbs: 'https://jobeljiji-glitch.github.io/Inmobi-Design-Task/#/',
  pdf: `${base}docs/glance-ai-stylist-research.pdf`,
  repo: 'https://github.com/jobeljiji-glitch/Inmobi-Design-Task',
}

export const PERSONA = {
  name: 'Sanjay, 35',
  role: 'Accounts lead in Pune. Married to Priya, with a 5-year-old daughter.',
  facts: [
    'Medium build, size L, 34 waist',
    'Galaxy M-series (₹15–20k); never changed his lock screen: a family photo, with Glance on',
    'Avoids shopping; always asks "is it worth it?"',
    'Priya and his sister Meera approve in the family WhatsApp group; he pays',
  ],
}

export const MOMENT: { date: string; label: string }[] = [
  { date: 'Sat 28 Nov', label: 'Glance 1, 7:42 pm' },
  { date: 'Mon 30 Nov', label: 'Glance 2, 6:58 pm' },
  { date: 'Tue 1 Dec', label: 'Order cut-off, 23:59' },
  { date: 'Wed 2 Dec', label: 'Jacket arrives' },
  { date: 'Fri 4 Dec', label: 'Family drives to Nashik' },
  { date: 'Sat 5 Dec', label: 'Sangeet (evening)' },
  { date: 'Sun 6 Dec', label: 'Wedding (morning)' },
  { date: 'Mon 7 Dec', label: 'Card retires' },
]

export type Source = { label: string; href: string }
export const RESEARCH: { icon: IconName; stat: string; title: string; body: string; sources: Source[] }[] = [
  {
    icon: 'groups',
    stat: '27 % are 35+',
    title: "Glance's audience",
    body: '61 % of lock-screen users are male, 27 % are 35 or over, and about 80 % of active users are on sub-$250 phones where Glance comes pre-installed. Sanjay sits where that 35+ quarter meets the ethnic-wear core.',
    sources: [
      { label: 'YourStory', href: 'https://yourstory.com/2024/03/inmobi-glance-lock-screen-235m-active-users-2023-ipl-world-cup' },
      { label: 'Counterpoint', href: 'https://counterpointresearch.com/?p=969379' },
    ],
  },
  {
    icon: 'thumb_down',
    stat: '"Isn\'t for sale"',
    title: 'What users say',
    body: 'Complaints cluster on two failures: renders that aren\'t really you ("distorted", wrong weight) and a lock screen you can\'t control ("my lock screen isn\'t for sale"). Praise clusters on looks that match how people already dress.',
    sources: [
      { label: 'Play Store', href: 'https://play.google.com/store/apps/details?id=com.glance.ai' },
      { label: 'Android Police', href: 'https://tech.yahoo.com/apps/articles/tested-virtually-unknown-ai-app-133710855.html' },
    ],
  },
  {
    icon: 'savings',
    stat: '88 %',
    title: 'Value-seeking buyers',
    body: '88 % of men\'s ethnic-wear purchases are made by the men themselves, and about half of buyers are 25–35. "Is it worth it?" blocks the purchase, not "do I like it?". The wedding season is a mass, time-boxed moment.',
    sources: [
      { label: 'Digital Terminal', href: 'https://digitalterminal.in/amp/story/e-commerce/flipkart-fashion-crosses-6-million-ethnic-wear-shoppers' },
      { label: 'Social Samosa', href: 'https://www.socialsamosa.com/marketing-shorts/wedding-season-demand-non-metro-growth-snapdeal-marketing-play-ishwar-rv-10899207' },
    ],
  },
  {
    icon: 'lock',
    stat: '71 %',
    title: 'Lock-screen ads',
    body: '71 % of Indians don\'t want ads on the lock screen. Glance AI is on Samsung lock screens only in the US, so the India version is designed for Glance\'s existing OEM lock screen, opt-in and clearly not an ad.',
    sources: [
      { label: 'YouGov', href: 'https://yougov.com/articles/44673-do-consumers-want-see-ads-their-phones-lock-screen' },
      { label: 'Business Standard', href: 'https://www.business-standard.com/companies/news/glance-ai-launches-on-samsung-us-powered-by-google-imagen4-125060401190_1.html' },
    ],
  },
]

export const TENSIONS: { id: string; tension: string; evidence: string; side: string }[] = [
  {
    id: '02',
    tension: "Doesn't look like me, or flatters me",
    evidence: 'Unmet expectations lead to dissatisfaction (Oliver, 1980), and in fashion that becomes a return. Reviews call renders "eerie" and distorted.',
    side: 'Honest over flattering. No slimming, "Preview, not a photo", fit notes by area, and a one-tap "Doesn\'t look like me?" that retires the render.',
  },
  {
    id: '03',
    tension: 'Public lock screen: what shows, who decides',
    evidence: 'Shoulder surfing is common, and people notice it in only 7 % of cases (Eiband et al., CHI 2017). Family photos are the top wallpaper choice.',
    side: 'His lock screen. No price and no family names on it; Hide my photo swaps in a flat-lay; the family photo is what\'s left after the event.',
  },
  {
    id: '01',
    tension: 'Why hand over a photo?',
    evidence: 'People value personalisation but worry about privacy (Awad & Krishnan, 2006).',
    side: 'Give value before asking. Three separate, skippable permissions; the photo is optional, and without it the card shows the jacket only.',
  },
  {
    id: '04',
    tension: 'Taste without sameness',
    evidence: 'Too many options lowers decisions (Iyengar & Lepper, 2000); diversity raises satisfaction (Ziegler et al., 2005).',
    side: 'Familiar first. One safe pick by default; "Usual · A step further · Warmer" is a swap he chooses, never the default.',
  },
]

export const CONCEPTS: { id: string; name: string; verdict: string; picked?: boolean }[] = [
  { id: 'L1', name: 'Moment card', verdict: 'Base layout', picked: true },
  { id: 'L3', name: 'One new piece', verdict: 'Merged into L1', picked: true },
  { id: 'L4', name: 'Family verdict', verdict: 'Second glance (Mon)', picked: true },
  { id: 'L6', name: 'Dress-code decoder', verdict: 'Subtext on L1' },
  { id: 'L2', name: 'Value verdict', verdict: 'Moved into the app' },
  { id: 'L7', name: 'Three-card stack', verdict: 'Swap sheet in the app' },
  { id: 'L5', name: 'Public / private', verdict: 'Setting: Hide my photo' },
  { id: 'L8', name: 'Ambient chip', verdict: '"Show me less" mode' },
]

export const DIRECTIONS: { id: string; name: string; verdict: string; why: string; picked?: boolean }[] = [
  { id: 'D1', name: 'One new piece, for the moment', verdict: 'Selected', why: 'Relevance, trust and conversion together, for a ~2-minute app session.', picked: true },
  { id: 'D2', name: 'Value-led (price first)', verdict: 'Rejected', why: 'Fast taps, but a price on the lock screen reads as an ad and exposes his spending.' },
  { id: 'D3', name: 'Ambient only', verdict: 'Kept as a mode', why: 'Zero intrusion, but it gives up the brief\'s "see yourself". Lives on as "Show me less".' },
  { id: 'D4', name: 'Family first', verdict: 'Rejected', why: 'Sends his image out before he has seen it, which breaks consent.' },
]

export type Lane = 'system' | 'lock' | 'app' | 'web'
export const LANES: Record<Lane, { label: string; icon: IconName }> = {
  system: { label: 'On the phone, unseen', icon: 'auto_awesome' },
  lock: { label: 'Lock screen', icon: 'lock' },
  app: { label: 'Glance app', icon: 'checkroom' },
  web: { label: 'Family, on the web', icon: 'groups' },
}

export const FLOW: { name: string; lane: Lane; when?: string; rule: string; branch?: string }[] = [
  { name: 'Detect', lane: 'system', rule: 'Calendar: Rohan\'s wedding, Nashik, 5–6 Dec. Opted in, 5–14 days away, an item can arrive before travel.', branch: 'Not eligible → stay silent' },
  { name: 'Style', lane: 'system', rule: 'Dress code + weather + what he owns + 1 new piece in L, in stock, in his usual price band.', branch: 'Render fails the face/body check → no card' },
  { name: 'Glance 1', lane: 'lock', when: 'Sat 28 Nov, 7:42 pm', rule: `"${LS1_HEADLINE}". No price, no names, no sound.`, branch: 'Not now → snooze 24 h · long-press → stop, with Undo' },
  { name: 'Look hub', lane: 'app', rule: 'Why this, Worth it?, Will it fit?, swap. One screen, doubts as sheets.', branch: 'Something he owns works → "no need to buy"' },
  { name: 'Ask family', lane: 'web', rule: 'Optional. A WhatsApp link to a vote page that needs no app; closes at 3 of 3 or after 24 h.' },
  { name: 'Glance 2', lane: 'lock', when: 'Mon 30 Nov, 6:58 pm', rule: 'Only if most of the family said yes, before the cut-off, not yet bought. Counts, never names.', branch: 'Most said try another → "See options"' },
  { name: 'Buy', lane: 'app', rule: 'Re-check price and stock before Pay. Owned items never in the cart. UPI (simulated).', branch: 'Cut-off passed → wear what you own' },
  { name: 'Ordered', lane: 'app', when: 'Arrives Wed 2 Dec', rule: 'Delivery first. The Saturday reminder only if he ticked the box.' },
  { name: 'Glance 3', lane: 'lock', when: 'Sat 5 Dec, 5:00 pm', rule: `"${copy.ls3.headline}". No purchase, just the payoff.` },
  { name: 'Retire', lane: 'lock', when: 'Mon 7 Dec', rule: 'The card is gone; his family photo is all that\'s left.' },
]

export const LIMITS: { icon: IconName; text: string }[] = [
  { icon: 'event', text: 'At most 1 card a day, and 3 per event' },
  { icon: 'schedule', text: 'Quiet hours 10 pm to 8 am' },
  { icon: 'visibility_off', text: 'No notifications, no sound, no vibration: the card is only there when he wakes the screen' },
  { icon: 'refresh', text: 'Every dismiss has Undo: Not now, Not for this event, Fewer like this, Turn off' },
  { icon: 'event_busy', text: 'Only for a real moment, and retired the day after it' },
]

export const GUARDRAILS: { title: string; body: string; test: string }[] = [
  {
    title: 'Family says yes means a majority',
    body: 'Glance 2 only says "Family says yes" when more than half of the whole family voted yes (2 of 3 or 3 of 3). One yes is not a yes.',
    test: 'votes.ts glance2Variant',
  },
  {
    title: 'No names or prices on the lock screen',
    body: 'The lock card has no price slot, and family names stay behind unlock. Counts only: "3 of 3".',
    test: '"never shows a price (A8)", "keeps the names inside the app"',
  },
  {
    title: '"Preview, not a photo"',
    body: `Every render is labelled as a preview, and every stylist card says "${STYLED_BY}". No slimming; "Doesn't look like me?" retires a bad render.`,
    test: 'qa-walk: preview + styledBy on A1, A1f, W1, LS1–LS3',
  },
  {
    title: 'Commission disclosure',
    body: `Worth it? says who earns: "${look.disclosure}" It also shows a cheaper rival (${PRICE.r1}).`,
    test: 'qa-walk: disclosure in A1w',
  },
  {
    title: 'Simulated UPI, re-checked',
    body: 'Pay re-checks price and stock first; if anything moved, he sees the new total before a second tap. The UPI sheet is labelled simulated, with no app names or logos.',
    test: 'checkout.ts recheck',
  },
  {
    title: 'No false urgency',
    body: 'No timers, countdowns or scarcity copy. The only deadline is the real delivery cut-off, Tue 1 Dec 23:59.',
    test: '"order cut-off is Tue 1 Dec 23:59…", scarcity scan 0 of 18 routes',
  },
]

export type Shot = { id: string; key: string; title: string; alt: string; note: string }
export const GALLERY: Shot[] = [
  {
    id: 'LS1',
    key: 'ls1',
    title: 'Glance 1 · Sat 28 Nov, 7:42 pm',
    alt: `Lock screen at 7:42 on Saturday 28 November. Sanjay in a maroon Nehru jacket over a cream kurta at a lit-up sangeet. Card: "SAT 5 – SUN 6 DEC", "${LS1_HEADLINE}", "Goes over your cream kurta", buttons See the look and Not now, chip Styled by Glance AI.`,
    note: `Lead with the moment, not the product. Sanjay never browses; a date forces the purchase. "${LS1_HEADLINE}" reads in two seconds and gives the reason and the effort before any price. The price stays behind unlock: on a public screen it reads as an ad and exposes his spending.`,
  },
  {
    id: 'A1',
    key: 'a1',
    title: 'Look hub',
    alt: `Look hub for Rohan's wedding. The render is tagged "New · ${PRICE.j1}" on the jacket and "Yours" on the kurta, labelled Preview, not a photo. A Sangeet / Wedding toggle, rows Worth it? and Fit, and buttons Buy and Ask family.`,
    note: 'One new piece, not an outfit. His blocker is "is it worth it?", not "do I like it?". Building on the kurta he owns makes the purchase small and believable. The render is labelled "Preview, not a photo", and "Doesn\'t look like me?" retires it: a flattering image wins the tap and loses the return.',
  },
  {
    id: 'A1w',
    key: 'a1w',
    title: 'Worth it?',
    alt: `Worth it? bottom sheet: ${PRICE.j1} on Myntra, lowest price found today; 2 looks this weekend; price steady for 30 days with an illustrative line; a ${PRICE.r1} option and why we picked Fabindia; and the commission disclosure. Button Got it.`,
    note: `Doubts answered on one screen, as sheets, so he never loses his place. Showing a cheaper rival (${PRICE.r1}) and our commission is what makes "lowest price we found" credible. The price line is marked Illustrative.`,
  },
  {
    id: 'LS2',
    key: 'ls2',
    title: 'Glance 2 · Mon 30 Nov, 6:58 pm',
    alt: 'Lock screen at 6:58 on Monday 30 November. Card: "SANGEET · SAT 5 DEC", "Family says yes", "3 of 3 · arrives Wed if you order today", buttons Buy in L and Not now.',
    note: 'The family votes where it already is: a WhatsApp link that needs no app. The answer comes back as one card, counts only, and only if a majority said yes and the order can still arrive in time. "Arrives Wed" is the real cut-off, not a countdown.',
  },
  {
    id: 'A3',
    key: 'a3',
    title: 'Checkout',
    alt: `Checkout: "Arrives Wed 2 Dec · before you leave on Fri" at the top, the maroon Nehru jacket in L at ${PRICE.j1}, his cream kurta and tan mojaris listed as "Yours, not added", sold and delivered by Myntra, an unticked reminder, and Pay ${PRICE.j1} via UPI.`,
    note: `Delivery first, then the one item. What he owns is listed as "Yours, not added" and never enters the cart: we'd rather sell one jacket he keeps than three he returns. Pay re-checks price and stock, and the reminder is off unless he ticks it.`,
  },
  {
    id: 'A4',
    key: 'a4',
    title: 'Ordered',
    alt: 'Ordered: "Arrives Wed 2 Dec", Maroon Nehru jacket, sold and delivered by Myntra. Notes that the lock screen goes back to his photo after the wedding and that he will be reminded on Saturday at 5 pm. A preview of the Sunday look and a Done button.',
    note: 'Status before celebration: the arrival date leads. It says up front that the lock screen goes back to his photo after the wedding, and the Saturday reminder exists only because he asked for it.',
  },
  {
    id: 'LS0',
    key: 'ls0',
    title: 'After the event · Mon 7 Dec',
    alt: 'Lock screen at 8:15 on Monday 7 December: only his family photo of Priya and their daughter on a beach at sunset. No Glance card.',
    note: 'Borrow the lock screen, then give it back. No notifications, at most one card a day and three per event, quiet hours, Undo on every dismiss. After the wedding the card retires and his family photo is all that\'s left: the opposite of the experience behind most Glance reviews.',
  },
]

export const NEXT_TESTS: { title: string; body: string }[] = [
  {
    title: 'Run it on a physical Android phone',
    body: 'Every check so far ran in Chromium at 360 × 800 and an emulated 412 × 915. Next: a mid-range Galaxy M or Redmi in Chrome, added to the home screen and opened full-screen, for gesture-bar overlap, scroll feel and how fast the hero loads on 4G.',
  },
  {
    title: '5-user test of Glance 1 comprehension',
    body: 'Show LS1 for 5 seconds to five people who match Sanjay, then ask: what is this for, what would you have to buy, and when is it needed? Pass = 4 of 5 name the wedding, "a jacket" and that nothing happens until they tap. Also ask whether it felt like an ad.',
  },
  {
    title: 'Open questions from the decision log',
    body: 'India lock-screen availability is the biggest assumption, and there is no data yet on opting in to self-imagery. At 200 % text the A1 hero labels overlap (readable, still tappable). "Only for real moments" wraps to 3 lines at 360 dp. A0\'s last "Learn more" scrolls under the Continue bar.',
  },
]

export const OTHER_DIRECTIONS: string[] = [
  'iOS via a Live Activity plus wallpaper and Siri',
  'Price hold until the event',
  'Rental for one-off formals',
  'A sister restyles one piece from the vote link',
  'Wardrobe import from order history',
  'Public-safe, outfit-only mode as the default for some users',
]

export const SOURCES: Source[] = [
  { label: 'YourStory: Glance lock-screen trends 2024', href: 'https://yourstory.com/2024/03/inmobi-glance-lock-screen-235m-active-users-2023-ipl-world-cup' },
  { label: 'Counterpoint: Glance price band', href: 'https://counterpointresearch.com/?p=969379' },
  { label: 'Business Standard: Glance AI on Samsung US', href: 'https://www.business-standard.com/companies/news/glance-ai-launches-on-samsung-us-powered-by-google-imagen4-125060401190_1.html' },
  { label: 'Retail Dive: Glance AI launch', href: 'https://gcp.retaildive.com/press-release/20250522-glance-ai-launches-ai-native-commerce-platform-built-on-deep-commerce-intel-1' },
  { label: 'YouGov: lock-screen ads', href: 'https://yougov.com/articles/44673-do-consumers-want-see-ads-their-phones-lock-screen' },
  { label: 'Digital Terminal: Flipkart ethnic wear', href: 'https://digitalterminal.in/amp/story/e-commerce/flipkart-fashion-crosses-6-million-ethnic-wear-shoppers' },
  { label: 'Social Samosa: wedding season', href: 'https://www.socialsamosa.com/marketing-shorts/wedding-season-demand-non-metro-growth-snapdeal-marketing-play-ishwar-rv-10899207' },
  { label: 'Play Store: Glance AI', href: 'https://play.google.com/store/apps/details?id=com.glance.ai' },
  { label: 'Android Police (via Yahoo)', href: 'https://tech.yahoo.com/apps/articles/tested-virtually-unknown-ai-app-133710855.html' },
]
