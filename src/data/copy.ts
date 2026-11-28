import { formatINR } from '../logic/money'

/**
 * Copy deck: every string from BUILD_KIT §8, verbatim, grouped by screen.
 * Cells that list options (separated by " · " or " / " in the kit) are arrays here.
 */
export const copy = {
  lock: {
    label: 'Styled by Glance AI',
  },
  ls1: {
    eyebrow: 'SAT 5 – SUN 6 DEC',
    headline: 'Wedding next weekend: add a jacket',
    sub: 'Goes over your cream kurta',
    cta: 'See the look',
    dismiss: 'Not now',
  },
  ls2: {
    eyebrow: 'SANGEET · SAT 5 DEC',
    /** Step 14: neutral (anyone can be asked), counts only. Supersedes §8 "Family says yes" (docs/decisions.md). */
    headline: 'They said yes',
    sub: '3 of 3',
    cta: 'Buy in L',
  },
  ls3: {
    eyebrow: 'TONIGHT · SANGEET',
    headline: 'Jacket over your cream kurta',
    sub: 'Tan mojaris. Have a great evening.',
    cta: 'Open look',
  },
  longpress: {
    title: 'Glance AI styling',
    items: ['Not now (until tomorrow)', 'Not for this event', 'Fewer like this', 'Turn off on lock screen'],
    undo: 'Hidden until tomorrow. Undo',
    /** The same line split for the Snackbar: message + action. */
    undoMessage: 'Hidden until tomorrow.',
    undoAction: 'Undo',
  },
  unlock: {
    hint: 'Unlock to continue',
  },
  /** Not in BUILD_KIT §8: lock-screen strings added in step 03 (see docs/decisions.md). */
  lockExtra: {
    ls3Dismiss: 'Not now',
    /** "Show me less" mode: one quiet pill on the family photo instead of the card. */
    ambient: 'Look ready for the wedding',
    /** Snackbar lines for the other long-press items (Not now uses longpress.undoMessage). */
    done: {
      notForEvent: 'Hidden for this event.',
      fewer: "You'll see fewer of these.",
    },
    deckLabel: 'Glance cards',
    /** Step 11 notification card: one-time hint under the card, and the focusable twin of long-press. */
    hint: 'Swipe to dismiss · hold for options',
    moreOptions: 'More options',
    /** Decorative lock-screen shortcuts (simulated, do nothing). */
    shortcuts: { flashlight: 'Flashlight (simulated)', camera: 'Camera (simulated)', unlock: 'Locked' },
    dotLabel: (i: number, n: number) => `Glance card ${i} of ${n}`,
    cricket: {
      eyebrow: 'LIVE · CRICKET',
      headline: '2nd ODI: 214 for 3',
      sub: '38 overs · chase on',
      cta: 'Open scorecard',
    },
    /** LS2 sub with the live count, shown on the card. Counts only, never names or the group (step 14). */
    ls2Sub: (n: number, total: number) => `${n} of ${total}`,
    /** LS2 when most of the people asked voted "Try another" (edge). The CTA opens the swap strip. */
    ls2Another: {
      headline: "They'd pick another",
      cta: 'See options',
    },
    /** Step 13: the try-another sub-line is counts only and never pushes a purchase. */
    ls2AnotherSub: (n: number, total: number) => `${n} of ${total} suggest another jacket`,
    alt: {
      family: 'Your wallpaper: family walking on a beach at sunset.',
      flatlay: 'The maroon cotton Nehru jacket over a cream kurta.',
    },
  },
  a1: {
    title: "Rohan's wedding",
    dates: 'Sat 5 – Sun 6 Dec · Nashik',
    tag: { new: 'New · ₹1,699', yours: 'Yours' },
    toggle: ['Sangeet', 'Wedding'],
    why: {
      sangeet:
        'Festive, not flashy. Your cream kurta stays; the jacket makes it an occasion. Nashik evenings are cool, so a jacket helps.',
      wedding: 'Same jacket over your white shirt for the morning ceremony. One buy, two looks.',
    },
    row: { worth: 'Worth it? · ₹1,699', fit: 'Fit · L, from orders you kept' },
    /** Step 14: "Get opinions" (anyone can be asked; the user wants a verdict back). Supersedes §8 "Ask family". */
    cta: 'Get opinions',
    secondary: 'Buy',
    preview: 'Preview, not a photo',
    ownedAlt: 'You already own a navy Nehru jacket that works with your cream kurta. No need to buy.',
    alt: {
      sangeet: 'Preview: you in a woven Nehru jacket over your cream kurta at an evening sangeet.',
      wedding: 'Preview: you in the same jacket over a white shirt at a morning wedding.',
    },
  },
  /**
   * Not in BUILD_KIT §8: A1 strings added in step 04 (see docs/decisions.md). The price helpers produce the §8
   * strings verbatim for j1 (tested) and follow the chosen jacket after a swap.
   */
  a1Extra: {
    tagNew: (price: number) => `New · ${formatINR(price)}`,
    rowWorth: (price: number) => `Worth it? · ${formatINR(price)}`,
    worthPrice: (price: number, store: string) => `${formatINR(price)} on ${store}`,
    tagNewAria: (price: number) => `New jacket, ${formatINR(price)}. Try a different jacket`,
    yoursAria: 'Yours: your cream kurta, already owned',
    styledBy: 'Styled by Glance AI',
    toggleLabel: 'Event',
    whyTitle: 'Why this look',
    swapped: (label: string) => `Swapped to ${label}.`,
    /** swap.jN split into its parts: "Usual · Maroon cotton · ₹1,699" → { label, desc, price }. */
    swapParts: (id: string) => {
      const [label, desc, price] = copy.swap[id as 'j1' | 'j2' | 'j3'].split(' · ')
      return { label, desc, price }
    },
    undo: 'Undo',
    cancel: 'Cancel',
    illustrative: 'Illustrative',
    sparkAria: (price: number) => `Illustrative 30-day price: flat at ${formatINR(price)}.`,
    regenerating: 'Making a new preview…',
    packshotAlt: (name: string) => `Product photo: ${name}.`,
    sizeAria: 'Your size: L',
    /** Step 11 look hub panel, chips, swap strip and bottom bar (docs/decisions.md). */
    productLine: (brand: string, size: string, day: string) => `${brand} · ${size} · Arrives ${day}`,
    chips: { worth: 'Worth it?', fit: (size: string) => `Fit: ${size}`, why: 'Why this' },
    swapLabel: 'Choose a jacket',
    swapAria: (id: string) => {
      const c = copy.a1Extra.swapParts(id)
      return `${c.label}: ${c.desc}, ${c.price}`
    },
    buyCta: (size: string, price: number) => `Buy in ${size} · ${formatINR(price)}`,
    askAgain: 'Ask again',
    whyParts: { sangeet: 'Sangeet', wedding: 'Wedding' },
  },
  worth: {
    title: 'Is it worth it?',
    price: '₹1,699 on Myntra',
    priceSub: 'Lowest price we found today',
    looks: '2 looks this weekend',
    looksSub: 'Sangeet + wedding, and office functions after',
    trend: 'Price steady for 30 days',
    trendSub: 'No sale announced before your event',
    alt: 'A ₹1,148 option exists (4.1★)',
    altSub: 'Thinner fabric, no known brand. We picked Fabindia for fit and finish.',
    disclosure:
      'Why this, and who earns: Glance earns a small commission from Myntra if you buy. No brand paid to be shown here.',
    ok: 'Got it',
  },
  fit: {
    title: 'Will it fit?',
    size: 'L',
    sizeSub: 'Based on 3 orders you kept',
    rows: ['Shoulders · true to size', 'Waist · relaxed', 'Length · hip length'],
    badge: 'Preview, not a photo. Real fabric drapes a little differently.',
    notMe: "Doesn't look like me?",
    ok: 'Got it',
  },
  notMe: {
    title: 'What looks off?',
    options: ['Face', 'Body shape', 'Colour', 'Something else'],
    cta: 'Fix it',
    done: "Updated. This preview won't be used again.",
  },
  swap: {
    title: 'Try a different jacket',
    j1: 'Usual · Maroon cotton · ₹1,699',
    j2: 'A step further · Mustard print · ₹1,899',
    j3: 'Warmer · Black wool · ₹1,819',
    cta: 'Choose',
  },
  a2: {
    title: 'Get opinions',
    question: "Jacket for Rohan's wedding?",
    answers: ['Looks good', 'Try another'],
    to: 'Family (WhatsApp)',
    privacy: 'Only this preview is shared. Votes come back to you.',
    cta: 'Send to WhatsApp',
  },
  wa: {
    message: "Jacket for Rohan's wedding? Tap to vote 👇 glance.ai/v/sanjay",
  },
  w1: {
    title: 'Sanjay asks:',
    question: 'Jacket for the sangeet?',
    yes: 'Looks good',
    no: 'Try another',
    note: 'No app or login needed',
    count: '2 of 3 voted',
    thanks: 'Thanks! Sanjay will see your vote.',
  },
  /** Not in BUILD_KIT §8: A2 / A2s / W1 strings added in step 05 (see docs/decisions.md). */
  a2Extra: {
    sharedAlt: 'The look you are asking about: the jacket over the cream kurta.',
    shareTitle: 'Share · (simulated)',
    targets: ['WhatsApp', 'Messages', 'Email', 'Copy link'],
    notInDemo: 'Not in this demo',
    /** Step 14: recipients row + "Change" sheet (single choice). Group labels and chat titles come from look.json askGroups. */
    change: 'Change',
    changeAria: (group: string) => `Change who you ask. Now: ${group}`,
    groupsTitle: 'Ask who?',
    groupSub: (n: number) => `${n} people`,
    contactsSub: (n: number) => `${n} contacts (simulated)`,
    simulated: '(simulated)',
    send: 'Send',
    sent: 'Sent',
    back: 'Back to Glance',
    /** A1 status row after sending. */
    waiting: (group: string, n: number, total: number) => `Waiting for ${group} · ${n} of ${total}`,
    votesIn: (group: string, n: number, total: number) => `${group} voted · ${n} of ${total}`,
  },
  w1Extra: {
    /** w1Count(2, 3) is §8 w1.count verbatim. */
    count: (n: number, total: number) => `${n} of ${total} voted`,
    url: 'glance.ai/v/sanjay',
    /** The jacket and its own price only (no other prices on the public page). */
    caption: (name: string, price: number) => `${name} · ${formatINR(price)}`,
    closed: 'Everyone has voted. Thank you!',
    alt: 'The look: a Nehru jacket over a cream kurta.',
    flatlayAlt: 'The jacket over a cream kurta, laid flat.',
  },
  a3: {
    title: 'Checkout',
    delivery: 'Arrives Wed 2 Dec · before you leave on Fri',
    item: 'Maroon Nehru jacket · L · Fabindia · ₹1,699',
    owned: 'Cream kurta · Yours, not added',
    seller: 'Sold & delivered by Myntra',
    remind: 'Remind me what to wear on Sat, 5 pm',
    total: 'Total ₹1,699',
    cta: 'Pay ₹1,699 via UPI',
    priceChanged: 'Price updated from ₹1,699 to ₹1,759 since this morning.',
    soldout: 'Maroon is sold out in L',
    late: "Nothing can reach you before Friday now. Here's how to wear what you own →",
  },
  /**
   * Not in BUILD_KIT §8: A3 / A3u / A4 strings added in step 06 (docs/decisions.md). The helpers give the §8
   * a3.* / a4.* strings verbatim for j1 at ₹1,699 (tested) and follow a swap or a changed price.
   */
  a3Extra: {
    names: { j1: 'Maroon Nehru jacket', j2: 'Mustard print Nehru jacket', j3: 'Black wool Nehru jacket' } as Record<
      string,
      string
    >,
    /** "Maroon Nehru jacket · L · Fabindia · ₹1,699" split for the item row. */
    itemName: (id: string) => copy.a3Extra.names[id] ?? 'Nehru jacket',
    itemMeta: (size: string, brand: string) => `${size} · ${brand}`,
    item: (id: string, size: string, brand: string, price: number) =>
      `${copy.a3Extra.itemName(id)} · ${size} · ${brand} · ${formatINR(price)}`,
    delivery: (day: string, leaveDay: string) => `Arrives ${day} · before you leave on ${leaveDay}`,
    totalLabel: 'Total',
    total: (price: number) => `${copy.a3Extra.totalLabel} ${formatINR(price)}`,
    cta: (price: number) => `Pay ${formatINR(price)} via UPI`,
    owned: { o1: 'Cream kurta · Yours, not added', o4: 'Tan mojaris · Yours, not added' } as Record<string, string>,
    ownedAria: 'Already yours, not in the cart',
    ownedTitle: 'Already yours',
    /** Step 11: one line, "Already yours: cream kurta, tan mojaris" (from the owned rows above). */
    ownedLine: (ids: string[]) =>
      `${copy.a3Extra.ownedTitle}: ${ids.map((id) => (copy.a3Extra.owned[id] ?? id).split(' · ')[0].toLowerCase()).join(', ')}`,
    priceChanged: (from: number, to: number) =>
      `Price updated from ${formatINR(from)} to ${formatINR(to)} since this morning.`,
    /** Step 13: sold out never swaps for him. soldout('Maroon', 'L') is a3.soldout. */
    soldout: (colour: string, size: string) => `${colour} is sold out in ${size}`,
    /** First word of the swap description: "Maroon cotton" → "Maroon". */
    colourOf: (id: string) => copy.a1Extra.swapParts(id).desc.split(' ')[0],
    soldoutOption: (id: string, price: number, day: string) =>
      `${copy.a1Extra.swapParts(id).desc} · ${formatINR(price)} · arrives ${day}`,
    soldoutChoose: 'Choose another jacket',
    soldoutAskAgain: 'Ask again',
    soldoutVoted: (group: string, colour: string) => `${group} voted on the ${colour.toLowerCase()}.`,
    /** Pay while nothing is chosen (disabled). */
    ctaDisabled: 'Pay via UPI',
    /** Shown when the pre-pay re-check finds something moved. */
    recheck: 'We checked again just now. Review the new total, then pay.',
    sellerNote: 'Returns and delivery handled by the seller.',
    lateTitle: 'Too late to order for Friday',
    packshotAlt: (name: string) => `Product photo: ${name}.`,
  },
  /**
   * Not in BUILD_KIT §8: step 13 commerce model (docs/decisions.md). Glance styles, the retailer sells: Myntra is the
   * merchant of record, his Myntra account is linked once on the first order, and every path can hand off to the
   * Myntra app. Text names only, no logos.
   */
  retailer: {
    account: 'Ordering from your Myntra account',
    accountSub: 'Home, Pune · linked on your first order',
    change: 'Change',
    changeAria: 'Change Myntra account or delivery address',
    handoffLink: 'Prefer the Myntra app? Continue there',
    handoffTitle: 'Continue in the Myntra app',
    handoffLead: (name: string, size: string) =>
      `We'll put the ${name} in ${size} into your Myntra cart. You pay there.`,
    handoffNote: 'Same price and delivery date. Glance only passes on the item and size.',
    stay: 'Stay here',
    moreTile: 'More on Myntra',
    moreTitle: 'More on Myntra',
    moreLead: (size: string, day: string) => `Opens Myntra filtered to Nehru jackets · ${size} · arrives by ${day}`,
    moreNote: 'Three picks for this moment, on purpose. There is no search inside Glance.',
    cancel: 'Cancel',
    open: 'Open Myntra (simulated)',
  },
  upi: {
    title: 'Pay with UPI (simulated)',
    amount: (price: number) => `Paying ${formatINR(price)} to Myntra`,
    apps: ['UPI app 1', 'UPI app 2', 'UPI app 3'],
    appSub: 'Simulated app',
    processing: 'Processing…',
    note: 'Simulated. No money moves and there is nothing to enter.',
    cancel: 'Cancel',
  },
  a4Extra: {
    delivery: (day: string) => `Arrives ${day}`,
    /** Same as a1.alt.wedding (image 06). */
    sundayAlt: 'Preview: you in the same jacket over a white shirt at a morning wedding.',
    sundayPackshotAlt: (name: string) => `Product photo: ${name}, to wear on Sunday morning with a white shirt.`,
    sundayTitle: 'Your Sunday look',
    orderedFor: (name: string, price: number) => `${name} · ${formatINR(price)}`,
    reminderOn: 'We will remind you what to wear on Sat, 5 pm.',
  },
  a4: {
    title: 'Ordered',
    delivery: 'Arrives Wed 2 Dec',
    sunday: 'Sunday morning: same jacket, white shirt',
    lockscreen: 'Your lock screen goes back to your photo after the wedding.',
    done: 'Done',
  },
  a5: {
    showLabel: 'Show on lock screen',
    show: ['Only for real moments', 'Show me less', 'Off'],
    showDefault: 'Only for real moments',
    hide: 'Hide my photo on the lock screen (show the outfit only)',
    quiet: 'Quiet hours: 10 pm – 8 am',
    data: 'Your photo, events and orders: view or delete',
  },
  a0: {
    title: 'Styling for your moments',
    items: [
      'Your photo: to show looks on you. Processed securely, never shared without your tap.',
      'Your calendar events: to notice occasions like weddings. Titles and dates only.',
      'Your Glance orders: to know your size and what you already own.',
    ],
    cta: 'Continue',
  },
  /** Not in BUILD_KIT §8: A0 strings added in step 07 (see docs/decisions.md). Titles/purposes come from a0.items. */
  a0Extra: {
    intro: 'Each one is separate and optional. Change them any time in Settings.',
    learnMore: 'Learn more',
    showLess: 'Show less',
    icons: ['face', 'event', 'shopping_bag'],
    details: [
      'One selfie, used only to draw previews of you in a look, each marked "Preview, not a photo". Without it you see the outfit on its own. Delete it any time.',
      'We read the title and date of upcoming events, never who is invited or any notes. Only an event 5 to 14 days away can bring a look.',
      'Your size and what you already own, so we suggest one new piece instead of a whole outfit. Nothing is bought without your tap.',
    ],
    needed: 'Without your events and orders, nothing appears on your lock screen.',
    /** Step 11: the info button on each row opens that permission's details in a sheet. */
    learnMoreAria: (title: string) => `Learn more: ${title}`,
  },
  /** Not in BUILD_KIT §8: A5 strings added in step 07. */
  a5Extra: {
    title: 'Glance AI settings',
    modeHint: {
      moments: 'A look appears only for real events, at most once a day.',
      less: 'A small pill on your lock screen instead of the full card.',
      off: 'Nothing on your lock screen. Your photo stays as it is.',
    },
    focusOff: 'Choose Off to stop looks on your lock screen. You can turn them back on here.',
    privacy: 'Privacy',
    lockSection: 'Lock screen',
    dataTitle: 'Data and permissions',
  },
} as const

export type Copy = typeof copy
