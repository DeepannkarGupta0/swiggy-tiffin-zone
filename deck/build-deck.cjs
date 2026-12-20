// Builds the visual redesign of the Swiggy Tiffin Zone v5 deck (5 slides, 16:9).
// Run: node build-deck.cjs
// Output: Swiggy_Tiffin_Zone_v6_visual.pptx in this folder.

const pptxgen = require('pptxgenjs');
const path = require('path');

const pptx = new pptxgen();
pptx.defineLayout({ name: 'W16x9', width: 13.333, height: 7.5 });
pptx.layout = 'W16x9';
pptx.author = 'Team Tiffin Zone';
pptx.company = 'Food for Thought 2.0';
pptx.title = 'Swiggy Tiffin Zone — Food for Thought 2.0 (visual deck)';
pptx.subject = 'Tiffin Zone: a monthly dinner plan for PG students with no mess';
pptx.theme = { headFontFace: 'Segoe UI', bodyFontFace: 'Segoe UI', lang: 'en-IN' };

const F = 'Segoe UI';
const S = pptx.ShapeType;

const C = {
  BG: 'FFFBF7',
  CARD: 'FFFFFF',
  INK: '1F2430',
  INK2: '3B4252',
  MUTED: '6B7280',
  MUTED2: '9AA1AE',
  ORANGE: 'FC8019',
  ORANGE_DARK: 'D9610A',
  ORANGE_SOFT: 'FFF1E4',
  PEACH: 'FFE3C8',
  LINE: 'F0E4D8',
  NAVY: '262B3A',
  GREEN: '1F8F4E',
  GREEN_SOFT: 'E9F7EE',
  RED: 'C93C3C',
  RED_SOFT: 'FDECEC',
  GOLD: 'F5A524',
  AMBER: 'FFF4E6',
};

// ---------- helpers ----------

function card(slide, x, y, w, h, o = {}) {
  slide.addShape(S.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: o.r ?? 0.07,
    fill: { color: o.fill ?? C.CARD },
    line: o.dash
      ? { color: o.line ?? 'F5B26B', width: o.lw ?? 1.25, dashType: 'dash' }
      : { color: o.line ?? C.LINE, width: o.lw ?? 1 },
    shadow: o.noShadow
      ? undefined
      : { type: 'outer', color: 'BFA58E', blur: 10, offset: 2, angle: 90, opacity: 0.16 },
  });
}

function text(slide, t, o = {}) {
  const opts = {
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
    fontFace: o.font ?? F,
    fontSize: o.fs ?? 10,
    color: o.color ?? C.INK2,
    bold: o.bold ?? false,
    italic: o.italic ?? false,
    align: o.align ?? 'left',
    valign: o.valign ?? 'top',
    margin: o.margin ?? 0,
  };
  if (o.lsm !== undefined) opts.lineSpacingMultiple = o.lsm;
  if (o.cs !== undefined) opts.charSpacing = o.cs;
  if (o.psa !== undefined) opts.paraSpaceAfterPt = o.psa;
  slide.addText(t, opts);
}

function pill(slide, label, x, y, w, h, fill, color, o = {}) {
  slide.addText(label, {
    x,
    y,
    w,
    h,
    shape: S.roundRect,
    rectRadius: 0.5,
    fill: { color: fill },
    line: { color: o.line ?? fill, width: o.lw ?? 1 },
    fontFace: F,
    fontSize: o.fs ?? 8,
    bold: o.bold ?? true,
    color,
    align: 'center',
    valign: 'middle',
    margin: 0,
    charSpacing: o.cs,
  });
}

function bulletList(slide, items, x, y, w, h, o = {}) {
  const runs = [];
  items.forEach((item, idx) => {
    const isLastItem = idx === items.length - 1;
    const parts = Array.isArray(item) ? item : [{ t: item, o: {} }];
    parts.forEach((part, j) => {
      const runOpts = {
        ...(part.o || {}),
        color: part.o?.color ?? o.color ?? C.INK2,
        fontSize: part.o?.fs ?? o.fs ?? 9.5,
        bold: part.o?.bold ?? false,
      };
      if (j === 0) runOpts.bullet = { characterCode: '25CF', indent: 9 };
      if (j === parts.length - 1) {
        runOpts.breakLine = !isLastItem;
        runOpts.paraSpaceAfterPt = o.gap ?? 4;
      } else {
        runOpts.breakLine = false;
      }
      runs.push({ text: part.t, options: runOpts });
    });
  });
  slide.addText(runs, {
    x,
    y,
    w,
    h,
    fontFace: F,
    valign: 'top',
    margin: 0,
    lineSpacingMultiple: o.lsm ?? 1.04,
  });
}

function deco(slide) {
  slide.addShape(S.ellipse, {
    x: 12.15,
    y: -0.85,
    w: 2.4,
    h: 2.4,
    fill: { color: 'FFE8D2', transparency: 45 },
    line: { color: 'FFE8D2', width: 0, transparency: 100 },
  });
  slide.addShape(S.ellipse, {
    x: 11.5,
    y: -1.1,
    w: 1.25,
    h: 1.25,
    fill: { color: 'FFD9B8', transparency: 55 },
    line: { color: 'FFD9B8', width: 0, transparency: 100 },
  });
}

function header(slide, num, section, title) {
  slide.background = { color: C.BG };
  deco(slide);
  text(slide, `${num}  ·  ${section}`, {
    x: 0.5,
    y: 0.27,
    w: 9,
    h: 0.24,
    fs: 10,
    bold: true,
    color: C.ORANGE_DARK,
    cs: 1.8,
    valign: 'middle',
  });
  text(slide, title, {
    x: 0.5,
    y: 0.52,
    w: 12.33,
    h: 0.64,
    fs: 23,
    bold: true,
    color: C.INK,
    valign: 'middle',
  });
}

function footer(slide, num) {
  slide.addShape(S.line, {
    x: 0.5,
    y: 7.06,
    w: 12.33,
    h: 0,
    line: { color: C.LINE, width: 1 },
  });
  text(slide, 'Swiggy Tiffin Zone  ·  Food for Thought 2.0', {
    x: 0.5,
    y: 7.14,
    w: 6,
    h: 0.18,
    fs: 8.3,
    color: C.MUTED2,
    valign: 'middle',
  });
  text(slide, `${num} / 5`, {
    x: 11.33,
    y: 7.12,
    w: 1.5,
    h: 0.2,
    fs: 8.8,
    bold: true,
    color: C.ORANGE_DARK,
    align: 'right',
    valign: 'middle',
  });
}

// ---------- Speaker notes (kept from the original v5 deck) ----------

const NOTES = [
  `Gap: hostel students have a mess, families a kitchen, PG students with no mess have neither.

Sources: platform fees from MediaNama and Inc42; LocalCircles survey Jan 2026 (self-reported); Zomato Everyday shutdown from Business Today (1 May 2025) and Outlook Business; Swiggy Daily shut Sept 2020 (Entrackr) and reported restarted ahead of the IPO (Inc42, Outlook Business): its current status was not confirmed. MealPe from its website; Raipur coverage not verified. We found no exact match to our model; that is not proof none exists. Swiggy Snacc (a quick-food app that shut in Feb 2026) is deliberately left out because it is a different product.

Fill the amber box with real survey numbers. Survey questions to run in DDU Nagar: where do you eat lunch on weekdays; monthly food spend and app orders a week; do you use a local tiffin and why did you leave or never join; would you join at Rs3,000-3,400 a month, and weekly payment; would you join if 8 neighbours in your building join; beyond meals, how many Swiggy or Zomato orders a month; preferred drop (PG door, building, campus gate); months you are away from the city.`,

  `Why Basic first: the upgrades are Rs210 of the Rs390 modelled contribution per student (54%) and every uptake rate is a guess, so the pilot proves the core plan first. Custom tiffin, Add-ons and Flex time stay visible as the roadmap because they are the differentiated part of the idea.

Delivery maths: run cost by kitchen distance is our assumption: Rs90 (0.8 km), Rs120 (1.8 km), Rs165 (3.0 km). Delivery per meal = run cost / tiffins per run, at 15 for a PG door and 20 for a building drop, building-drop prices rounded up to cover cost (A: 6 and 4.5 shown as 5; B: 8 and 6; C: 11 and 8.25 shown as 9). Food Rs42 is the same fixed menu at all three kitchens; real kitchen quotes will differ. Month = 60 x (42 + delivery + Rs6 fee): A 3,240, B 3,360, C 3,540 at the door; building drop 3,180, 3,240, 3,420. GST (5% base case) is added on top. Kitchen C costs more than the Rs3,000-4,000 local tiffin benchmark only at the top end, which is why distance matters. We removed the earlier 40-tiffin campus run because one rider cannot carry that many. Custom tiffin fee Rs8 (Rs4 kitchen, Rs4 Swiggy) and Flex Rs15 are assumptions. Add-on take of 15% sits below the 16-35% commission reported for the main app.

Refund rule: no refunds for taste or skipped meals (students could game them), but a missed delivery gets re-delivery or a refund, the student's choice, because credit-instead-of-refund is a known complaint.`,

  `Journey: (1) join the waitlist for your PG building; we launch only at 30 sign-ups. (2) compare kitchens by distance and see one monthly price. (3) pick a kitchen and a drop mode: PG door (about 15 tiffins a run) or building drop (about 20 a run, needs 8+ neighbours). (4) eat dinner (about 8 pm) from the fixed rotating menu. (5) pause with a day's notice, report a missed delivery (re-delivery or refund, student's choice), rate the kitchen, then renew or swap kitchen. No refund for taste or skipped meals.
The three phone screens are sketches of what the prototype web app will show; they are not built yet. Prices on screen are the slide 2 numbers, all assumptions: PG door Kitchen A / B / C = Rs3,240 / 3,360 / 3,540 a month before GST; building drop = Rs3,180 / 3,240 / 3,420.
Arithmetic (our calculation on assumptions): month = 60 x (Rs42 food + delivery + Rs6 Swiggy fee). Delivery = run cost / tiffins per run, with run cost Rs90 / 120 / 165 for 0.8 / 1.8 / 3.0 km. Door: 90/15 = 6, 120/15 = 8, 165/15 = 11. Building: 90/20 = 4.5 shown as 5, 120/20 = 6, 165/20 = 8.25 shown as 9 (rounded up so delivery is never charged below cost).
GST (unresolved, sources conflict between 5% and 18%): at 5% the door price becomes Rs3,402 / 3,528 / 3,717 and the building price Rs3,339 / 3,402 / 3,591. At 18% the door price becomes Rs3,823 / 3,965 / 4,177. It is also not known whether GST is already inside kitchen prices. Confirm with a CA before submission.
Price check: local tiffin at Rs3,000-4,000 a month = Rs50-67 a meal (team observation, not a survey). Tiffin Zone sits in the same band, so the pitch is trust (FSSAI number, ratings), one price, pause and refund. Add survey evidence on why students left or never joined a local tiffin.
Rider point: unions demanded removal of 10-minute delivery options in Dec 2025 (our gaps report). Fixed slots and batched runs are the opposite of that speed model. A run-fee floor for riders is an idea to test, not costed.
PG owner (not on the slide, not costed): tenants who stay, a drop shelf, a small per-meal credit.`,

  `Be blunt: the base margin is thin, and a 30-40 student pilot cannot pay for itself. Basic earns about Rs3 a meal, so 30-40 students earn Rs5,400-7,200 a month (30 x 180, 40 x 180) against a Rs15,000 coordinator. The pilot buys evidence on renewal, not profit.
Contribution per student per month (all assumptions):
- Basic plan (pilot) Rs180: Rs6 fee less about Rs1.2 payment cost and Rs1.5 support = Rs3.3 a meal, rounded down to Rs3, x 60 = Rs180. Delivery is passed through at cost.
- Add-ons (phase 2) Rs80: 25% of meals (15 of 60) carry an add-on averaging Rs35; Swiggy keeps 15% = 15 x 5.25 = about Rs79.
- Custom tiffin (phase 2) Rs70: 30% of students customise; Rs8 fee a meal, Rs4 to the kitchen, Rs4 to Swiggy: 30% x 60 x 4 = Rs72, shown as 70.
- Flex time (phase 2) Rs60: 20% of students pay Rs15 more a meal and the extra delivery costs about Rs10: 20% x 60 x 5 = Rs60.
- Total with upgrades Rs390. Rs210 of it (54%) rests on untested uptake.
Break-even per zone for a Rs15,000 a month coordinator: Basic 15,000 / 180 = 83.3, so 84 students (83 would leave Rs60 short; earlier drafts showed 83). With upgrades 15,000 / 390 = 38.5, so 39. Shared by 3 zones (Rs5,000 each): 5,000 / 180 = 27.8, so 28; 5,000 / 390 = 12.8, so 13.
Scale (our calculation, illustrative): 100 zones x 40 students = 4,000 students. Basic: 4,000 x 180 x 12 = Rs86.4 lakh a year. With upgrades: 4,000 x 390 x 12 = Rs1.87 crore a year. The 40 students a zone is our assumption, matching the pilot size. Direct profit is small by design; the pitch rests on retention and tier-2 acquisition.
Cannibalisation: Rs17.58 x 60 = Rs1,055 in platform fee for a twice-a-day orderer, against Rs6 x 60 = Rs360 here. This compares fee revenue, not profit. Extra-orders value: 2 x Rs300 x 7.7% = about Rs46; the Rs300 basket is our assumption, the 7.7% contribution margin of GOV is from the team's Swiggy research report.
Delivery cost per meal: Rs5-11 comes from our assumed run costs (Rs90 / 120 / 165) over 15-20 tiffins a run. The Rs55-60 per solo order is as reported by News Karnataka (May 2026); re-check before submission. Food delivery earns about 3.4% adjusted EBITDA on GOV (Q2 FY27, via Inc42), so lower fulfilment cost matters more than higher fees.
Fees: Swiggy Rs17.58 (Mar 2026) and Zomato Rs14.90 (MediaNama, Inc42).
Not yet in the model: GST on the fee, the gig-worker levy (rate not notified), kitchen onboarding, rider waiting while a batch fills, refunds on a failed kitchen.`,

  `Pilot cost (assumption): coordinator Rs15,000 + trial meals Rs13,000 (up to 40 students x 6 meals x Rs54 = Rs12,960; Rs54 is Kitchen A at the PG door: 42 + 6 + 6) + contingency Rs12,000 = about Rs40,000.
Reality check: at 30-40 students Basic earns about Rs3 a meal x 60 = Rs180 a student, so Rs5,400-7,200 a month, against a Rs15,000 coordinator. Break-even is 84 students on Basic, 39 with upgrades (slide 4). The pilot proves renewal and delivery cost; it does not make money.
Checkpoints and stop rules are our proposals to be agreed with Swiggy, not benchmarks from research.
- Before launch: launch only at 30 sign-ups from the building waitlist.
- Week 1: no rider acceptance means change slots first.
- Week 4: delivery of Rs10 a meal or less and 12+ tiffins a run are the targets; above Rs12 a meal we stop or drop the costliest kitchen. Check against the model: at 12 tiffins a run Kitchen A costs Rs7.50 a meal (90/12), Kitchen B exactly Rs10 (120/12) and Kitchen C Rs13.75 (165/12), which breaches the stop rule. Kitchen C needs 17 tiffins a run to reach Rs10 (165/10 = 16.5), so it only works with building drops (20 a run = Rs8.25). Consider starting with Kitchens A and B.
- Month 2: target 70%+ renew; stop or redesign if under 50% sign up for month two. Target of 2+ extra Swiggy orders per subscriber a month.
- Phase 2 targets, only if Basic passes: 25%+ of meals with an add-on, 30%+ customise.
Lunch: at 1 pm the student is likely on campus, not in the PG. The pilot is dinner only; lunch is a later test after we survey weekday lunch habits.
Risks: the full list of loopholes is kept in the team's working notes. Not verified by us: the FSSAI Dec 2024 advisory wording, the gig-worker levy rate (1-2% of turnover, capped at 5% of payouts, as reported) and the GST 5% vs 18% conflict. Check each before submission.
Sources: MediaNama and Inc42 (fees, Swiggy results); LocalCircles Jan 2026; Entrackr, Inc42, Business Today and Outlook Business (Swiggy Daily, Zomato Everyday); MealPe; News Karnataka (delivery cost); FSSAI advisory 3 Dec 2024. Anything marked assumption is our estimate, not verified.`,
];

// =====================================================================
// SLIDE 1 — CAMPUS INSIGHT
// =====================================================================
{
  const s = pptx.addSlide();
  header(s, 1, 'CAMPUS INSIGHT', 'A real gap, but meal plans have failed before, so Tiffin Zone goes narrower');

  // Left: problem card
  card(s, 0.5, 1.42, 6.05, 2.22);
  text(s, 'PG students with no mess pay app prices every day', {
    x: 0.68,
    y: 1.54,
    w: 5.7,
    h: 0.28,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });

  const tiles = [
    {
      big: '₹17.58',
      cap: 'Swiggy platform fee per order (Mar 2026), up from ₹2 in Aug 2023. Zomato: ₹14.90.',
      src: 'MediaNama · Inc42',
    },
    {
      big: '₹1,055',
      cap: 'Platform fee alone for 60 orders a month (two a day).',
      src: 'Our calculation',
    },
    {
      big: '55%',
      cap: 'Say app prices beat dine-in; 87% want both prices shown.',
      src: 'LocalCircles, Jan 2026 · 79,000+ respondents',
    },
  ];
  const tileW = 1.83;
  const tileY = 1.88;
  const tileH = 1.19;
  tiles.forEach((t, i) => {
    const tx = 0.68 + i * (tileW + 0.1);
    card(s, tx, tileY, tileW, tileH, { fill: 'FFF3E7', line: 'FFE3C8', noShadow: true, r: 0.06 });
    text(s, t.big, {
      x: tx + 0.11,
      y: tileY + 0.08,
      w: tileW - 0.2,
      h: 0.33,
      fs: 19,
      bold: true,
      color: C.ORANGE_DARK,
      valign: 'middle',
    });
    text(s, t.cap, {
      x: tx + 0.11,
      y: tileY + 0.44,
      w: tileW - 0.2,
      h: 0.46,
      fs: 7.8,
      color: C.INK2,
      lsm: 1.02,
    });
    text(s, t.src, {
      x: tx + 0.11,
      y: tileY + 0.94,
      w: tileW - 0.2,
      h: 0.18,
      fs: 6.4,
      bold: true,
      color: C.MUTED2,
      valign: 'bottom',
    });
  });
  text(s, '₹17.58 is 11.7% of a ₹150 basket, before delivery, packaging and GST (our calculation).', {
    x: 0.68,
    y: 3.14,
    w: 5.72,
    h: 0.16,
    fs: 7.5,
    color: C.MUTED,
  });
  text(s, 'We found no price audit of tier-2 cities or student bills (desk research, Dec 2026). That is not proof none exists.', {
    x: 0.68,
    y: 3.31,
    w: 5.72,
    h: 0.16,
    fs: 7.5,
    color: C.MUTED,
    italic: true,
  });

  // Gap callout
  card(s, 0.5, 3.72, 6.05, 0.56, { noShadow: true });
  s.addShape(S.roundRect, {
    x: 0.5,
    y: 3.72,
    w: 0.075,
    h: 0.56,
    rectRadius: 0.03,
    fill: { color: C.ORANGE },
    line: { color: C.ORANGE, width: 0 },
  });
  text(
    s,
    [
      { text: 'The gap:  ', options: { bold: true, color: C.ORANGE_DARK } },
      {
        text: 'Hostel students have a mess, families a kitchen; PG students with no mess have neither. ',
        options: {},
      },
      { text: 'A team member lives this first-hand.', options: { bold: true, color: C.INK } },
    ],
    { x: 0.73, y: 3.79, w: 5.68, h: 0.42, fs: 8.7, color: C.INK2, valign: 'middle', lsm: 1.02 }
  );

  // Where Tiffin Zone differs
  card(s, 0.5, 4.38, 6.05, 1.45);
  text(s, 'Where Tiffin Zone differs', {
    x: 0.68,
    y: 4.47,
    w: 5.6,
    h: 0.24,
    fs: 11.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  bulletList(
    s,
    [
      'Tier-2 PG students with no mess, not metro office workers',
      'Batched delivery to a campus point or building, not single drops',
      'Demand-gated pilot: 30 sign-ups first; Basic plan only, dinner first',
      'Stop rules agreed upfront, so a failed pilot is cheap for Swiggy',
      'Swiggy already has the riders, payments and trust a tiffin seller lacks',
    ],
    0.68,
    4.77,
    5.72,
    0.98,
    { fs: 8.8, gap: 1.2, lsm: 1.0 }
  );

  // Right: chart card
  card(s, 6.72, 1.42, 6.11, 2.22);
  text(s, 'Platform fee per order (₹)', {
    x: 6.9,
    y: 1.54,
    w: 3.8,
    h: 0.26,
    fs: 12,
    bold: true,
    color: C.INK,
    valign: 'middle',
  });
  text(s, 'Swiggy vs Zomato · Aug 2023 → Mar 2026', {
    x: 6.9,
    y: 1.79,
    w: 3.9,
    h: 0.18,
    fs: 7.8,
    color: C.MUTED,
  });
  pill(s, '8.8× since Aug 2023', 11.25, 1.57, 1.4, 0.26, C.ORANGE_SOFT, C.ORANGE_DARK, { fs: 7.6 });

  s.addChart(
    pptx.ChartType.bar,
    [
      {
        name: 'Platform fee (₹)',
        labels: ['Swiggy · Aug 2023', 'Swiggy · before hike', 'Swiggy · Mar 2026', 'Zomato · now'],
        values: [2, 14.99, 17.58, 14.9],
      },
    ],
    {
      x: 6.82,
      y: 1.9,
      w: 5.92,
      h: 1.66,
      barDir: 'col',
      barGapWidthPct: 55,
      chartColors: ['FC8019'],
      showLegend: false,
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelFontSize: 8.5,
      dataLabelFontFace: F,
      dataLabelFontBold: true,
      dataLabelColor: '1F2430',
      dataLabelFormatCode: '0.00',
      catAxisLabelFontSize: 7.8,
      catAxisLabelColor: '3A4050',
      catAxisLabelFontFace: F,
      catAxisLineShow: false,
      valAxisHidden: true,
      valAxisMinVal: 0,
      valAxisMaxVal: 21,
      showCatName: false,
      showSerName: false,
      showPercent: false,
      fill: 'FFFFFF',
    }
  );

  // Right: prior attempts table card
  card(s, 6.72, 3.72, 6.11, 2.17);
  text(s, 'Prior attempts and neighbours', {
    x: 6.9,
    y: 3.79,
    w: 5.6,
    h: 0.24,
    fs: 11.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });

  const th = (t) => ({
    text: t,
    options: { bold: true, color: 'FFFFFF', fill: { color: C.NAVY }, fontSize: 7.7, valign: 'middle' },
  });
  const cell = (t, o = {}) => ({
    text: t,
    options: {
      fontSize: 7.5,
      color: o.color ?? C.INK2,
      bold: o.bold ?? false,
      fill: { color: o.fill ?? 'FFFFFF' },
      valign: 'middle',
    },
  });
  const rows = [
    [th('Player'), th('What it did'), th('Outcome')],
    [
      cell('Swiggy Daily', { bold: true, color: C.INK }),
      cell('Homestyle meal plans, Gurugram (2019)'),
      cell(
        [
          { text: 'Shut ', options: { bold: true, color: C.RED } },
          {
            text: 'Sept 2020 (Entrackr); reported restarted in Bengaluru before the IPO (Inc42). Current status to confirm',
          },
        ],
        {}
      ),
    ],
    [
      cell('Zomato Everyday', { bold: true, color: C.INK, fill: 'FFFAF4' }),
      cell('Home-style meals from ₹89 in select metros (2023)', { fill: 'FFFAF4' }),
      cell(
        [
          { text: 'Shut ', options: { bold: true, color: C.RED } },
          { text: 'May 2025; CEO saw no path to profit (Business Today, Outlook Business)' },
        ],
        { fill: 'FFFAF4' }
      ),
    ],
    [
      cell('MealPe', { bold: true, color: C.INK }),
      cell('Tiffin software for PGs and hostels; lists Raipur, Bhopal, Indore'),
      cell([
        { text: 'Live. ', options: { bold: true, color: C.GREEN } },
        { text: 'Software only, no delivery network. Coverage to verify' },
      ]),
    ],
    [
      cell('Local tiffin sellers', { bold: true, color: C.INK, fill: 'FFFAF4' }),
      cell('Student subscriptions, weekly menus; Raipur about ₹3,000–4,000 a month (team observation)', {
        fill: 'FFFAF4',
      }),
      cell(
        [
          { text: 'Live. ', options: { bold: true, color: C.GREEN } },
          { text: 'Our real price benchmark' },
        ],
        { fill: 'FFFAF4' }
      ),
    ],
  ];
  s.addTable(rows, {
    x: 6.86,
    y: 4.05,
    w: 5.83,
    colW: [1.08, 2.15, 2.6],
    rowH: [0.26, 0.39, 0.39, 0.3, 0.39],
    fontFace: F,
    border: { type: 'solid', pt: 0.75, color: 'EFE4D9' },
    margin: 0.04,
    valign: 'middle',
  });

  // Survey strip
  card(s, 0.5, 5.97, 12.33, 0.93, {
    fill: C.AMBER,
    line: 'F5B26B',
    dash: true,
    noShadow: true,
    lw: 1.25,
    r: 0.06,
  });
  text(s, 'SURVEY NUMBERS TO FILL BEFORE SUBMISSION', {
    x: 0.68,
    y: 6.05,
    w: 6,
    h: 0.2,
    fs: 8.5,
    bold: true,
    color: C.ORANGE_DARK,
    cs: 1.2,
    valign: 'middle',
  });
  const survey = [
    '[__] PG students surveyed in DDU Nagar; [__]% have no mess; average food spend ₹[__] a month',
    '[__]% would join a monthly plan at ₹[__]; [__]% eat weekday lunch on campus',
    '[__] Swiggy or Zomato orders a month beyond meals',
  ];
  survey.forEach((t, i) => {
    const sx = 0.68 + i * 4.15;
    const sw = i === 2 ? 3.85 : 3.98;
    s.addShape(S.ellipse, {
      x: sx,
      y: 6.36,
      w: 0.21,
      h: 0.21,
      fill: { color: C.ORANGE },
      line: { color: C.ORANGE, width: 0 },
    });
    text(s, String(i + 1), {
      x: sx,
      y: 6.36,
      w: 0.21,
      h: 0.21,
      fs: 7.8,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle',
    });
    text(s, t, { x: sx + 0.3, y: 6.3, w: sw - 0.32, h: 0.48, fs: 8, color: C.INK2, lsm: 1.0 });
  });

  footer(s, 1);
  s.addNotes(NOTES[0]);
}

// =====================================================================
// SLIDE 2 — PROPOSED SOLUTION
// =====================================================================
{
  const s = pptx.addSlide();
  header(s, 2, 'PROPOSED SOLUTION', 'Tiffin Zone: one monthly plan, with nearby kitchens compared by distance');

  // Basic plan card
  card(s, 0.5, 1.44, 4.95, 3.35);
  text(s, 'Basic plan: the pilot product', {
    x: 0.68,
    y: 1.57,
    w: 4.0,
    h: 0.3,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  pill(s, 'PILOT', 4.56, 1.61, 0.7, 0.22, C.ORANGE_SOFT, C.ORANGE_DARK, { fs: 7, cs: 0.8 });

  bulletList(
    s,
    [
      [
        { t: 'Fixed rotating menu: ', o: { bold: true, color: C.INK } },
        { t: 'rice, 3 rotis, dal, sabzi, salad' },
      ],
      [
        { t: 'Dinner (about 8 pm) first; ', o: { bold: true, color: C.INK } },
        { t: 'lunch tested later through a campus pickup point' },
      ],
      [
        { t: '2–3 partner kitchens ', o: { bold: true, color: C.INK } },
        { t: 'near each PG cluster; the student picks one, each cooking 30–40 tiffins a day in bulk' },
      ],
      [
        { t: 'One monthly price shown up front: ', o: { bold: true, color: C.INK } },
        { t: 'food, delivery, Swiggy fee and GST' },
      ],
      [
        { t: "Pause with a day's notice. ", o: { bold: true, color: C.INK } },
        { t: "Missed delivery = re-delivery or refund, student's choice; no refund for taste or skips" },
      ],
      [
        { t: 'Every kitchen shows its FSSAI number ', o: { bold: true, color: C.INK } },
        { t: 'and is rated monthly' },
      ],
    ],
    0.68,
    2.02,
    4.6,
    2.62,
    { fs: 11.1, gap: 9, lsm: 1.16 }
  );

  // Compare kitchens card
  card(s, 5.62, 1.44, 7.21, 3.35);
  text(s, 'Compare kitchens: the nearer the kitchen, the lower the price', {
    x: 5.8,
    y: 1.57,
    w: 6.9,
    h: 0.3,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });

  const th2 = (t, align = 'left', fill = C.NAVY) => ({
    text: t,
    options: { bold: true, color: 'FFFFFF', fill: { color: fill }, fontSize: 7.6, align, valign: 'middle' },
  });
  const c2 = (t, o = {}) => ({
    text: t,
    options: {
      fontSize: 8.7,
      color: o.color ?? C.INK2,
      bold: o.bold ?? false,
      fill: { color: o.fill ?? 'FFFFFF' },
      align: o.align ?? 'center',
      valign: 'middle',
    },
  });
  const kRows = [
    [
      th2('Kitchen'),
      th2('Distance', 'center'),
      th2('Food a meal', 'center'),
      th2('Delivery: PG door', 'center'),
      th2('Delivery: building drop', 'center'),
      th2('Month at PG door', 'center'),
    ],
    [
      c2('Kitchen A', { bold: true, color: C.INK, align: 'left' }),
      c2('0.8 km'),
      c2('₹42'),
      c2('₹6'),
      c2('₹5'),
      c2('₹3,240', { bold: true, color: C.ORANGE_DARK }),
    ],
    [
      c2('Kitchen B', { bold: true, color: C.INK, align: 'left', fill: 'FFFAF4' }),
      c2('1.8 km', { fill: 'FFFAF4' }),
      c2('₹42', { fill: 'FFFAF4' }),
      c2('₹8', { fill: 'FFFAF4' }),
      c2('₹6', { fill: 'FFFAF4' }),
      c2('₹3,360', { bold: true, color: C.ORANGE_DARK, fill: 'FFFAF4' }),
    ],
    [
      c2('Kitchen C', { bold: true, color: C.INK, align: 'left' }),
      c2('3.0 km'),
      c2('₹42'),
      c2('₹11'),
      c2('₹9'),
      c2('₹3,540', { bold: true, color: C.ORANGE_DARK }),
    ],
  ];
  s.addTable(kRows, {
    x: 5.8,
    y: 1.98,
    w: 6.85,
    colW: [1.05, 0.82, 0.9, 1.0, 1.3, 1.78],
    rowH: [0.32, 0.33, 0.33, 0.33],
    fontFace: F,
    border: { type: 'solid', pt: 0.75, color: 'EFE4D9' },
    margin: 0.04,
    valign: 'middle',
  });

  text(s, 'Delivery per meal (₹)', {
    x: 5.8,
    y: 3.35,
    w: 3.2,
    h: 0.18,
    fs: 8.4,
    bold: true,
    color: C.INK,
    valign: 'middle',
  });
  s.addChart(
    pptx.ChartType.bar,
    [
      { name: 'PG door', labels: ['A · 0.8 km', 'B · 1.8 km', 'C · 3.0 km'], values: [6, 8, 11] },
      { name: 'Building drop', labels: ['A · 0.8 km', 'B · 1.8 km', 'C · 3.0 km'], values: [5, 6, 9] },
    ],
    {
      x: 5.78,
      y: 3.52,
      w: 3.5,
      h: 1.2,
      barDir: 'col',
      barGapWidthPct: 60,
      chartColors: ['FC8019', '2C3444'],
      showLegend: true,
      legendPos: 'b',
      legendFontSize: 7.2,
      legendFontFace: F,
      legendColor: '3A4050',
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelFontSize: 7.2,
      dataLabelFontFace: F,
      dataLabelFontBold: true,
      dataLabelColor: '1F2430',
      dataLabelFormatCode: '0',
      catAxisLabelFontSize: 7.2,
      catAxisLabelColor: '3A4050',
      catAxisLabelFontFace: F,
      catAxisLineShow: false,
      valAxisHidden: true,
      valAxisMinVal: 0,
      valAxisMaxVal: 14,
      showCatName: false,
      showSerName: false,
      showPercent: false,
      fill: 'FFFFFF',
    }
  );

  bulletList(
    s,
    [
      'Delivery is per meal, set by drop mode: PG door (about 15 tiffins a run) or building drop (about 20 a run, when 8+ neighbours join)',
      'Month = 60 meals of food + delivery + ₹6 Swiggy fee, before 5% GST. Delivery is charged at cost, never below it',
    ],
    9.44,
    3.38,
    3.25,
    1.32,
    { fs: 8.2, gap: 3, lsm: 1.02 }
  );

  // Phase 2 strip
  pill(s, 'AFTER THE PILOT', 0.5, 4.95, 1.32, 0.26, C.ORANGE, 'FFFFFF', { fs: 7.2, cs: 0.8 });
  text(
    s,
    [
      { text: 'Optional paid upgrades — Phase 2 only if Basic passes.  ', options: { bold: true, color: C.INK } },
      { text: 'They are ' },
      { text: '54% of the modelled contribution', options: { bold: true, color: C.ORANGE_DARK } },
      { text: ' and every uptake rate is a guess.' },
    ],
    { x: 1.95, y: 4.95, w: 10.85, h: 0.26, fs: 9.6, color: C.INK2, valign: 'middle' }
  );

  const ups = [
    {
      title: 'Custom tiffin',
      pill: '₹8 packing fee a meal',
      body: 'Build your own: rotis or rice portion, a choice of sabzi, a protein. Order a day ahead. ₹4 to the kitchen, ₹4 to Swiggy.',
      color: C.ORANGE,
    },
    {
      title: 'Add-ons',
      pill: 'Swiggy keeps 15%',
      body: 'Extra rotis, egg or paneer, a sweet, a lassi, billed monthly. Higher margin for Swiggy and the kitchen.',
      color: C.GOLD,
    },
    {
      title: 'Flex time',
      pill: '₹15 more a meal',
      body: 'Pick your own delivery window. Smaller batches cost about ₹10 more to deliver, so the fee covers it.',
      color: C.NAVY,
    },
  ];
  ups.forEach((u, i) => {
    const x = 0.5 + i * 4.175;
    card(s, x, 5.32, 3.98, 1.42);
    s.addShape(S.roundRect, {
      x: x + 0.17,
      y: 5.45,
      w: 0.06,
      h: 0.28,
      rectRadius: 0.03,
      fill: { color: u.color },
      line: { color: u.color, width: 0 },
    });
    text(s, u.title, { x: x + 0.32, y: 5.43, w: 1.6, h: 0.3, fs: 13, bold: true, color: C.INK, valign: 'middle' });
    pill(s, u.pill, x + 1.86, 5.46, 1.96, 0.24, C.ORANGE_SOFT, C.ORANGE_DARK, { fs: 7.8 });
    text(s, u.body, { x: x + 0.18, y: 5.85, w: 3.62, h: 0.84, fs: 9.8, color: C.INK2, lsm: 1.13 });
  });

  footer(s, 2);
  s.addNotes(NOTES[1]);
}

// =====================================================================
// SLIDE 3 — USER JOURNEY AND EXPERIENCE
// =====================================================================

function outlineBtn(slide, x, y, w, h, label) {
  slide.addText(label, {
    x,
    y,
    w,
    h,
    shape: S.roundRect,
    rectRadius: 0.12,
    fill: { color: 'FFFFFF' },
    line: { color: '2B3040', width: 1.3 },
    fontFace: F,
    fontSize: 9.2,
    bold: true,
    color: C.INK,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
}

function phoneFrame(slide, x, y, w, h, title) {
  slide.addShape(S.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.12,
    fill: { color: 'FFFDFB' },
    line: { color: '2B3040', width: 2.2 },
    shadow: { type: 'outer', color: 'BFA58E', blur: 12, offset: 3, angle: 90, opacity: 0.22 },
  });
  slide.addShape(S.roundRect, {
    x: x + 0.13,
    y: y + 0.13,
    w: w - 0.26,
    h: 0.44,
    rectRadius: 0.06,
    fill: { color: C.ORANGE },
    line: { color: C.ORANGE, width: 0 },
  });
  text(slide, title, {
    x: x + 0.27,
    y: y + 0.13,
    w: w - 0.5,
    h: 0.44,
    fs: 10,
    bold: true,
    color: 'FFFFFF',
    valign: 'middle',
  });
}

{
  const s = pptx.addSlide();
  header(s, 3, 'USER JOURNEY AND EXPERIENCE', 'Choose a kitchen, see one monthly price, pause or report in the app');

  // Steps strip
  const steps = [
    '1  ·  Join waitlist',
    '2  ·  Compare prices',
    '3  ·  Pick kitchen and drop',
    '4  ·  Eat dinner',
    '5  ·  Pause, report, renew',
  ];
  steps.forEach((st, i) => {
    const x = 0.5 + i * 2.49;
    s.addText(st, {
      x,
      y: 1.4,
      w: 2.37,
      h: 0.38,
      shape: S.roundRect,
      rectRadius: 0.5,
      fill: { color: C.NAVY },
      line: { color: C.NAVY, width: 1 },
      fontFace: F,
      fontSize: 9.1,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  });

  text(s, 'Steps 1–3 · Join and compare', {
    x: 0.5,
    y: 1.88,
    w: 2.72,
    h: 0.2,
    fs: 9,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  text(s, 'Step 4 · Eat', { x: 3.38, y: 1.88, w: 2.72, h: 0.2, fs: 9, bold: true, color: C.ORANGE_DARK, valign: 'middle' });
  text(s, 'Step 5 · Renew or swap', {
    x: 6.26,
    y: 1.88,
    w: 2.72,
    h: 0.2,
    fs: 9,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });

  // ----- Phone 1 -----
  phoneFrame(s, 0.5, 2.14, 2.72, 4.34, 'Tiffin Zone · DDU Nagar');
  text(s, 'Dinner plan · 60 meals a month', { x: 0.68, y: 2.82, w: 2.36, h: 0.18, fs: 7.8, color: C.MUTED });
  s.addText('PG door', {
    x: 0.67,
    y: 3.04,
    w: 1.08,
    h: 0.27,
    shape: S.roundRect,
    rectRadius: 0.5,
    fill: { color: C.NAVY },
    line: { color: C.NAVY, width: 0 },
    fontFace: F,
    fontSize: 7.6,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
  s.addText('Building drop', {
    x: 1.81,
    y: 3.04,
    w: 1.23,
    h: 0.27,
    shape: S.roundRect,
    rectRadius: 0.5,
    fill: { color: 'FFFFFF' },
    line: { color: 'D9CFC5', width: 1 },
    fontFace: F,
    fontSize: 7.6,
    bold: true,
    color: C.INK2,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
  const ks = [
    { name: 'Kitchen A', km: '0.8 km', price: '₹3,240', hi: true },
    { name: 'Kitchen B', km: '1.8 km', price: '₹3,360' },
    { name: 'Kitchen C', km: '3.0 km', price: '₹3,540' },
  ];
  ks.forEach((k, i) => {
    const ky = 3.42 + i * 0.72;
    s.addShape(S.roundRect, {
      x: 0.67,
      y: ky,
      w: 2.38,
      h: 0.64,
      rectRadius: 0.06,
      fill: { color: k.hi ? 'FFF4E9' : 'FFFFFF' },
      line: { color: k.hi ? C.ORANGE : 'EFE4D9', width: k.hi ? 1.6 : 1 },
    });
    text(s, k.name, { x: 0.79, y: ky + 0.1, w: 1.3, h: 0.2, fs: 9, bold: true, color: C.INK });
    text(s, k.km, { x: 0.79, y: ky + 0.33, w: 1.0, h: 0.18, fs: 7.3, color: C.MUTED });
    text(s, k.price, {
      x: 1.8,
      y: ky + 0.09,
      w: 1.14,
      h: 0.22,
      fs: 10.2,
      bold: true,
      color: C.ORANGE_DARK,
      align: 'right',
    });
    text(s, 'a month', { x: 1.8, y: ky + 0.34, w: 1.14, h: 0.16, fs: 6.8, color: C.MUTED, align: 'right' });
  });
  text(s, 'Prices before GST', { x: 0.68, y: 5.63, w: 2.0, h: 0.18, fs: 7.2, color: C.MUTED });
  s.addText('Join waitlist', {
    x: 0.67,
    y: 5.88,
    w: 2.38,
    h: 0.38,
    shape: S.roundRect,
    rectRadius: 0.12,
    fill: { color: C.ORANGE },
    line: { color: C.ORANGE, width: 0 },
    fontFace: F,
    fontSize: 9.5,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // ----- Phone 2 -----
  phoneFrame(s, 3.38, 2.14, 2.72, 4.34, "Tonight's tiffin");
  s.addShape(S.roundRect, {
    x: 3.55,
    y: 2.9,
    w: 2.38,
    h: 0.78,
    rectRadius: 0.06,
    fill: { color: 'F4F5F7' },
    line: { color: 'ECE7E1', width: 1 },
  });
  text(s, 'Kitchen A', { x: 3.69, y: 3.0, w: 2.0, h: 0.22, fs: 10, bold: true, color: C.INK });
  text(s, 'Arriving about 8 pm', { x: 3.69, y: 3.25, w: 2.1, h: 0.2, fs: 8.7, bold: true, color: C.GREEN });
  text(s, 'Fixed rotating menu', { x: 3.55, y: 3.88, w: 2.2, h: 0.18, fs: 8.2, bold: true, color: C.MUTED });
  text(s, 'Rice · 3 rotis · dal · sabzi · salad', {
    x: 3.55,
    y: 4.1,
    w: 2.38,
    h: 0.44,
    fs: 10,
    color: C.INK2,
    lsm: 1.05,
  });
  s.addShape(S.line, { x: 3.55, y: 4.66, w: 2.38, h: 0, line: { color: 'EFE4D9', width: 1 } });
  outlineBtn(s, 3.55, 4.8, 2.38, 0.38, 'Pause tomorrow');
  text(s, "Needs a day's notice", { x: 3.55, y: 5.22, w: 2.3, h: 0.16, fs: 7.2, color: C.MUTED });
  outlineBtn(s, 3.55, 5.48, 2.38, 0.38, 'Report missed delivery');
  text(s, 'Re-delivery or refund, your choice', { x: 3.55, y: 5.9, w: 2.35, h: 0.16, fs: 7.2, color: C.MUTED });

  // ----- Phone 3 -----
  phoneFrame(s, 6.26, 2.14, 2.72, 4.34, 'Month 1 done');
  text(s, 'How was Kitchen A?', { x: 6.44, y: 2.86, w: 2.36, h: 0.24, fs: 10.2, bold: true, color: C.INK });
  text(s, '★★★★★', { x: 6.44, y: 3.14, w: 2.36, h: 0.36, fs: 20, color: C.GOLD, font: 'Segoe UI Symbol' });
  s.addShape(S.roundRect, {
    x: 6.43,
    y: 3.8,
    w: 2.38,
    h: 0.62,
    rectRadius: 0.1,
    fill: { color: C.ORANGE },
    line: { color: C.ORANGE, width: 0 },
  });
  text(s, 'Renew for month 2', {
    x: 6.43,
    y: 3.87,
    w: 2.38,
    h: 0.26,
    fs: 9.6,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
  });
  text(s, '₹3,240 · PG door', { x: 6.43, y: 4.12, w: 2.38, h: 0.2, fs: 7.6, color: 'FFFFFF', align: 'center' });
  outlineBtn(s, 6.43, 4.56, 2.38, 0.36, 'Swap kitchen');
  s.addShape(S.roundRect, {
    x: 6.43,
    y: 5.08,
    w: 2.38,
    h: 1.1,
    rectRadius: 0.06,
    fill: { color: 'FFFFFF' },
    line: { color: 'F0A35B', width: 1.1, dashType: 'dash' },
  });
  text(s, 'Phase 2 only', { x: 6.56, y: 5.18, w: 2.1, h: 0.2, fs: 8.6, bold: true, color: C.ORANGE_DARK });
  text(s, 'Add-ons, custom tiffin and flex time appear here if Basic passes', {
    x: 6.56,
    y: 5.41,
    w: 2.1,
    h: 0.62,
    fs: 8.1,
    color: C.INK2,
    lsm: 1.08,
  });

  // ----- Right: Who gets what -----
  card(s, 9.2, 2.14, 3.63, 2.6);
  text(s, 'Who gets what', {
    x: 9.38,
    y: 2.26,
    w: 3.2,
    h: 0.28,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  const who = [
    { k: 'Student', c: C.ORANGE, t: 'one monthly price, pause, re-delivery or refund' },
    { k: 'Kitchen', c: C.GREEN, t: '30–40 tiffins a day and assured monthly payment' },
    { k: 'Rider', c: C.NAVY, t: 'one batched run, not many single drops' },
    { k: 'Swiggy', c: C.GOLD, t: 'a prepaid month, not 60 nightly app decisions' },
  ];
  who.forEach((w, i) => {
    const wy = 2.64 + i * 0.5;
    s.addShape(S.ellipse, {
      x: 9.38,
      y: wy + 0.045,
      w: 0.13,
      h: 0.13,
      fill: { color: w.c },
      line: { color: w.c, width: 0 },
    });
    text(
      s,
      [
        { text: w.k + ': ', options: { bold: true, color: C.INK } },
        { text: w.t, options: { color: C.INK2 } },
      ],
      { x: 9.6, y: wy, w: 3.08, h: 0.46, fs: 8.9, lsm: 1.04 }
    );
  });

  // Price check
  card(s, 9.2, 4.86, 3.63, 1.64, { fill: 'FFF3E4', line: 'FFD9B8', noShadow: true });
  text(s, 'Price check', {
    x: 9.38,
    y: 4.97,
    w: 3.2,
    h: 0.24,
    fs: 11.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  text(
    s,
    'A month at the PG door is ₹3,240–3,540 before GST; local tiffin is about ₹3,000–4,000 (team observation). Same band, so we win on trust and convenience, not price.',
    { x: 9.38, y: 5.29, w: 3.28, h: 1.12, fs: 9.5, color: C.INK2, lsm: 1.15 }
  );

  text(
    s,
    'Screens are sketches of the prototype. Prices are before GST (5% vs 18% unresolved); kitchen prices and run costs are assumptions until local quotes confirm them.',
    { x: 0.5, y: 6.64, w: 12.33, h: 0.24, fs: 8, color: C.MUTED, valign: 'middle' }
  );

  footer(s, 3);
  s.addNotes(NOTES[2]);
}

// =====================================================================
// SLIDE 4 — BUSINESS IMPACT
// =====================================================================
{
  const s = pptx.addSlide();
  header(s, 4, 'BUSINESS IMPACT', 'Direct profit is small; the case rests on retention and tier-2 students');

  // Card 1: contribution
  card(s, 0.5, 1.42, 5.55, 2.18);
  text(s, '₹180 → ₹390', {
    x: 0.68,
    y: 1.53,
    w: 2.95,
    h: 0.46,
    fs: 25,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  text(s, 'Swiggy contribution per student a month: Basic, then with upgrades (assumptions)', {
    x: 0.68,
    y: 2.02,
    w: 2.95,
    h: 0.46,
    fs: 9,
    color: C.INK2,
    lsm: 1.06,
  });
  text(s, '₹ per student / month', { x: 3.64, y: 1.57, w: 2.28, h: 0.18, fs: 7.8, bold: true, color: C.MUTED, valign: 'middle' });
  s.addChart(
    pptx.ChartType.bar,
    [{ name: 'Contribution', labels: ['Basic', 'With upgrades'], values: [180, 390] }],
    {
      x: 3.56,
      y: 1.76,
      w: 2.38,
      h: 1.7,
      barDir: 'col',
      barGapWidthPct: 75,
      chartColors: ['FC8019'],
      showLegend: false,
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelFontSize: 10,
      dataLabelFontFace: F,
      dataLabelFontBold: true,
      dataLabelColor: '1F2430',
      dataLabelFormatCode: '0',
      catAxisLabelFontSize: 8,
      catAxisLabelColor: '3A4050',
      catAxisLabelFontFace: F,
      catAxisLineShow: false,
      valAxisHidden: true,
      valAxisMinVal: 0,
      valAxisMaxVal: 470,
      showCatName: false,
      showSerName: false,
      showPercent: false,
      fill: 'FFFFFF',
    }
  );

  // Card 2: break-even students
  card(s, 6.2, 1.42, 3.25, 2.18);
  text(s, '84 → 39', {
    x: 6.38,
    y: 1.53,
    w: 2.9,
    h: 0.46,
    fs: 25,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  text(s, 'Students a zone to cover a ₹15,000 coordinator: Basic, then with upgrades (28 → 13 if 3 zones share)', {
    x: 6.38,
    y: 2.02,
    w: 2.92,
    h: 0.46,
    fs: 8.3,
    color: C.INK2,
    lsm: 1.03,
  });
  const be = [
    { label: 'Basic', v: 84, c: C.ORANGE },
    { label: 'With upgrades', v: 39, c: C.ORANGE },
    { label: '3 zones share', v: 28, c: C.NAVY },
    { label: 'Shared + upgrades', v: 13, c: C.NAVY },
  ];
  const beMax = 84;
  const beTrack = 1.28;
  be.forEach((b, i) => {
    const by = 2.57 + i * 0.23;
    text(s, b.label, { x: 6.38, y: by, w: 1.12, h: 0.16, fs: 7.3, color: C.INK2, valign: 'middle' });
    s.addShape(S.roundRect, {
      x: 7.52,
      y: by + 0.035,
      w: beTrack,
      h: 0.09,
      rectRadius: 0.5,
      fill: { color: 'F4EDE5' },
      line: { color: 'F4EDE5', width: 0 },
    });
    s.addShape(S.roundRect, {
      x: 7.52,
      y: by + 0.035,
      w: Math.max(0.08, (beTrack * b.v) / beMax),
      h: 0.09,
      rectRadius: 0.5,
      fill: { color: b.c },
      line: { color: b.c, width: 0 },
    });
    text(s, String(b.v), { x: 8.84, y: by, w: 0.42, h: 0.16, fs: 7.6, bold: true, color: C.INK, valign: 'middle' });
  });

  // Card 3: annual direct profit
  card(s, 9.6, 1.42, 3.23, 2.18);
  text(s, '₹0.9–1.9 crore', {
    x: 9.78,
    y: 1.53,
    w: 2.9,
    h: 0.46,
    fs: 23,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  text(s, 'Direct profit a year at 100 zones × 40 students: Basic, then with upgrades (our calculation)', {
    x: 9.78,
    y: 2.02,
    w: 2.9,
    h: 0.46,
    fs: 8.4,
    color: C.INK2,
    lsm: 1.04,
  });
  const sc = [
    { label: 'Basic', v: 0.9, txt: '₹0.9 crore', c: C.ORANGE },
    { label: 'Upgrades', v: 1.9, txt: '₹1.9 crore', c: C.GREEN },
  ];
  sc.forEach((b, i) => {
    const by = 2.62 + i * 0.34;
    text(s, b.label, { x: 9.78, y: by, w: 0.9, h: 0.16, fs: 7.4, color: C.INK2, valign: 'middle' });
    s.addShape(S.roundRect, {
      x: 10.58,
      y: by + 0.035,
      w: 1.12,
      h: 0.09,
      rectRadius: 0.5,
      fill: { color: 'F4EDE5' },
      line: { color: 'F4EDE5', width: 0 },
    });
    s.addShape(S.roundRect, {
      x: 10.58,
      y: by + 0.035,
      w: Math.max(0.08, (1.12 * b.v) / 1.9),
      h: 0.09,
      rectRadius: 0.5,
      fill: { color: b.c },
      line: { color: b.c, width: 0 },
    });
    text(s, b.txt, { x: 11.74, y: by, w: 0.95, h: 0.16, fs: 7.5, bold: true, color: C.INK, valign: 'middle' });
  });
  text(s, '100 zones × 40 students = 4,000 students', {
    x: 9.78,
    y: 3.31,
    w: 2.9,
    h: 0.16,
    fs: 7.4,
    color: C.MUTED,
    valign: 'middle',
  });

  // Three levers
  text(s, 'Why it is still worth a pilot: three levers', {
    x: 0.5,
    y: 3.72,
    w: 8,
    h: 0.24,
    fs: 11.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });

  const levers = [
    {
      n: '1',
      c: C.ORANGE,
      title: 'Retention',
      body: 'A prepaid month replaces 60 nightly app decisions. Swiggy (₹17.58) and Zomato (₹14.90) fees are near-identical, so only a plan changes the habit.',
    },
    {
      n: '2',
      c: C.GREEN,
      title: 'Tier-2 acquisition',
      body: 'PG students with no mess in cities like Raipur. Each subscriber is a Swiggy account; we test for 2+ extra Swiggy orders a month.',
    },
    {
      n: '3',
      c: C.NAVY,
      title: 'Cheaper delivery',
      body: 'A batched run costs about ₹5–11 a meal (our assumption) against a reported ₹55–60 per solo order (News Karnataka, May 2026).',
    },
  ];
  levers.forEach((lv, i) => {
    const x = 0.5 + i * 4.175;
    card(s, x, 4.0, 3.98, 1.62);
    s.addShape(S.ellipse, {
      x: x + 0.18,
      y: 4.13,
      w: 0.28,
      h: 0.28,
      fill: { color: lv.c },
      line: { color: lv.c, width: 0 },
    });
    text(s, lv.n, {
      x: x + 0.18,
      y: 4.13,
      w: 0.28,
      h: 0.28,
      fs: 9.5,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle',
    });
    text(s, lv.title, { x: x + 0.55, y: 4.12, w: 3.25, h: 0.3, fs: 12, bold: true, color: C.INK, valign: 'middle' });
    text(s, lv.body, { x: x + 0.18, y: 4.49, w: 3.62, h: 0.58, fs: 9.25, color: C.INK2, lsm: 1.08 });
    if (i === 2) {
      // mini comparison bars: batched vs solo delivery cost per meal
      const bx = x + 1.22;
      const maxW = 1.9;
      s.addShape(S.roundRect, { x: bx, y: 5.08, w: maxW, h: 0.1, rectRadius: 0.5, fill: { color: 'F4EDE5' }, line: { color: 'F4EDE5', width: 0 } });
      s.addShape(S.roundRect, { x: bx, y: 5.08, w: (maxW * 8) / 60, h: 0.1, rectRadius: 0.5, fill: { color: C.ORANGE }, line: { color: C.ORANGE, width: 0 } });
      text(s, 'Batched ₹5–11', { x: x + 0.18, y: 5.04, w: 1.0, h: 0.17, fs: 7.2, bold: true, color: C.INK2, valign: 'middle' });
      s.addShape(S.roundRect, { x: bx, y: 5.3, w: maxW, h: 0.1, rectRadius: 0.5, fill: { color: 'F4EDE5' }, line: { color: 'F4EDE5', width: 0 } });
      s.addShape(S.roundRect, { x: bx, y: 5.3, w: (maxW * 57.5) / 60, h: 0.1, rectRadius: 0.5, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
      text(s, 'Solo ₹55–60', { x: x + 0.18, y: 5.26, w: 1.0, h: 0.17, fs: 7.2, bold: true, color: C.INK2, valign: 'middle' });
    }
  });

  // Cannibalisation band
  card(s, 0.5, 5.74, 12.33, 0.96, { fill: 'FFF3E4', line: 'FFD5B0', noShadow: true, r: 0.06 });
  text(
    s,
    [
      { text: 'The hard question: cannibalisation. ', options: { bold: true, color: C.ORANGE_DARK, fontSize: 9.7 } },
      {
        text: 'A student ordering twice a day pays ₹1,055 a month in platform fee; in Tiffin Zone the fee is ₹360 (₹6 × 60). The plan pays only if the student would otherwise be lost to Zomato or a local tiffin, or orders extra: two extra orders are worth about ₹46 a month (assumed ₹300 basket × 7.7% margin). So month-two renewal is the number that matters.',
      },
    ],
    { x: 0.68, y: 5.82, w: 8.62, h: 0.8, fs: 8.8, color: C.INK2, lsm: 1.07, valign: 'middle' }
  );

  // Mini bar visual: platform fee per month
  text(s, 'Platform fee a month (₹)', { x: 9.46, y: 5.82, w: 2.2, h: 0.16, fs: 7.2, bold: true, color: C.MUTED });
  const barMax = 1.28;
  // row 1
  text(s, 'Now · 2 orders/day', { x: 9.46, y: 6.02, w: 1.15, h: 0.15, fs: 6.7, color: C.INK2, valign: 'middle' });
  s.addShape(S.roundRect, { x: 10.62, y: 6.04, w: barMax, h: 0.11, rectRadius: 0.5, fill: { color: C.ORANGE }, line: { color: C.ORANGE, width: 0 } });
  text(s, '₹1,055', { x: 11.94, y: 6.0, w: 0.72, h: 0.17, fs: 7.2, bold: true, color: C.INK, valign: 'middle' });
  // row 2
  text(s, 'Tiffin Zone · ₹6×60', { x: 9.46, y: 6.22, w: 1.15, h: 0.15, fs: 6.7, color: C.INK2, valign: 'middle' });
  s.addShape(S.roundRect, { x: 10.62, y: 6.24, w: (barMax * 360) / 1055, h: 0.11, rectRadius: 0.5, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
  text(s, '₹360', { x: 11.12, y: 6.2, w: 0.6, h: 0.17, fs: 7.2, bold: true, color: C.INK, valign: 'middle' });
  text(s, '+2 extra Swiggy orders ≈ ₹46 a month', { x: 9.46, y: 6.43, w: 3.05, h: 0.15, fs: 6.7, color: C.MUTED, valign: 'middle' });

  text(
    s,
    'Not yet in the model: GST on the fee, gig-worker levy (rate not notified), kitchen onboarding, rider waiting while a batch fills, refunds on a failed kitchen.',
    { x: 0.5, y: 6.79, w: 12.33, h: 0.2, fs: 7.6, color: C.MUTED, valign: 'middle' }
  );

  footer(s, 4);
  s.addNotes(NOTES[3]);
}

// =====================================================================
// SLIDE 5 — EXECUTION PLAN
// =====================================================================
{
  const s = pptx.addSlide();
  header(s, 5, 'EXECUTION PLAN', 'One zone, one month, 30 sign-ups, with stop rules agreed before we start');

  // Timeline checkpoints
  const phases = [
    {
      tag: 'BEFORE LAUNCH',
      main: '30+ sign-ups from the building waitlist',
      stop: 'Under 30: we do not launch',
      color: C.ORANGE,
    },
    {
      tag: 'WEEK 1',
      main: 'Riders accept our delivery slots',
      stop: 'No acceptance: change slots first',
      color: C.GOLD,
    },
    {
      tag: 'WEEK 4',
      main: 'Delivery ₹10 a meal or less, 12+ tiffins a run',
      stop: 'Above ₹12 a meal: stop, or drop the costliest kitchen',
      color: C.ORANGE,
    },
    {
      tag: 'MONTH 2',
      main: '70%+ renew; 2+ extra Swiggy orders per subscriber',
      stop: 'Under 50% sign up for month two: stop or redesign',
      color: C.NAVY,
    },
  ];
  phases.forEach((p, i) => {
    const x = 0.5 + i * 3.125;
    card(s, x, 1.4, 2.96, 1.66);
    s.addShape(S.roundRect, {
      x: x + 0.02,
      y: 1.4,
      w: 2.92,
      h: 0.075,
      rectRadius: 0.03,
      fill: { color: p.color },
      line: { color: p.color, width: 0 },
    });
    text(s, p.tag, {
      x: x + 0.17,
      y: 1.53,
      w: 2.6,
      h: 0.2,
      fs: 8.4,
      bold: true,
      color: C.ORANGE_DARK,
      cs: 1.1,
      valign: 'middle',
    });
    text(s, p.main, { x: x + 0.17, y: 1.76, w: 2.62, h: 0.55, fs: 10.3, bold: true, color: C.INK, lsm: 1.04, valign: 'middle' });
    s.addShape(S.line, { x: x + 0.17, y: 2.36, w: 2.62, h: 0, line: { color: 'EFE4D9', width: 1 } });
    text(s, 'STOP RULE', {
      x: x + 0.17,
      y: 2.43,
      w: 1.2,
      h: 0.18,
      fs: 6.7,
      bold: true,
      color: C.RED,
      cs: 0.7,
      valign: 'middle',
    });
    text(s, p.stop, { x: x + 0.17, y: 2.62, w: 2.62, h: 0.38, fs: 8.1, color: C.INK2, lsm: 1.03 });
  });

  // The pilot card
  card(s, 0.5, 3.22, 6.2, 3.53);
  text(s, 'The pilot', {
    x: 0.68,
    y: 3.33,
    w: 2.5,
    h: 0.28,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  pill(s, '~₹40,000 · assumption', 4.48, 3.36, 1.55, 0.24, C.ORANGE_SOFT, C.ORANGE_DARK, { fs: 7.5 });

  const pilotRows = [
    ['Where: ', 'DDU Nagar, Raipur; 2–3 partner kitchens'],
    ['What: ', 'Basic plan only, dinner only; lunch is a later test'],
    ['Cost: ', 'about ₹40,000 (assumption): coordinator ₹15,000, trial meals ₹13,000, contingency ₹12,000'],
    ['Needs: ', 'kitchen agreements, FSSAI checks, rider slots, a GST ruling, PG owner tie-ups'],
    ['Then: ', 'zone by zone across Raipur, then Jabalpur'],
  ];
  const pRuns = [];
  pilotRows.forEach(([label, val]) => {
    pRuns.push({ text: label, options: { bold: true, color: C.INK } });
    pRuns.push({ text: val, options: { color: C.INK2, breakLine: true, paraSpaceAfterPt: 5 } });
  });
  text(s, pRuns, { x: 0.68, y: 3.7, w: 3.72, h: 1.9, fs: 9.5, color: C.INK2, lsm: 1.07 });

  // Cost breakdown mini chart (inside pilot card, right)
  text(s, 'Where ~₹40,000 goes', { x: 4.58, y: 3.63, w: 2.0, h: 0.2, fs: 8.4, bold: true, color: C.INK, valign: 'middle' });
  const costs = [
    { name: 'Coordinator', val: '₹15,000', frac: 1, c: C.ORANGE },
    { name: 'Trial meals', val: '₹13,000', frac: 13000 / 15000, c: C.GOLD },
    { name: 'Contingency', val: '₹12,000', frac: 12000 / 15000, c: C.NAVY },
  ];
  costs.forEach((c, i) => {
    const cy = 3.93 + i * 0.5;
    text(s, c.name, { x: 4.58, y: cy, w: 1.1, h: 0.16, fs: 7.7, color: C.INK2, valign: 'middle' });
    text(s, c.val, { x: 5.5, y: cy, w: 1.0, h: 0.16, fs: 7.7, bold: true, color: C.INK, align: 'right', valign: 'middle' });
    s.addShape(S.roundRect, {
      x: 4.58,
      y: cy + 0.2,
      w: 1.93,
      h: 0.11,
      rectRadius: 0.5,
      fill: { color: 'F4EDE5' },
      line: { color: 'F4EDE5', width: 0 },
    });
    s.addShape(S.roundRect, {
      x: 4.58,
      y: cy + 0.2,
      w: 1.93 * c.frac,
      h: 0.11,
      rectRadius: 0.5,
      fill: { color: c.c },
      line: { color: c.c, width: 0 },
    });
  });
  text(s, 'Total about ₹40,000', {
    x: 4.58,
    y: 5.4,
    w: 1.93,
    h: 0.16,
    fs: 7,
    color: C.MUTED,
    valign: 'middle',
  });

  // Reality check strip
  card(s, 0.68, 5.66, 5.84, 0.9, { fill: 'FFF3E4', line: 'FFD9B8', noShadow: true, r: 0.05 });
  text(
    s,
    [
      { text: 'Reality check: ', options: { bold: true, color: C.ORANGE_DARK } },
      { text: '30–40 students earn Swiggy about ₹5,400–7,200 a month on Basic, so the pilot buys evidence, not profit.', options: { color: C.INK2 } },
    ],
    { x: 0.84, y: 5.74, w: 5.52, h: 0.74, fs: 9, lsm: 1.08, valign: 'middle' }
  );

  // Risks card
  card(s, 6.9, 3.22, 5.93, 3.53);
  text(s, 'Top risks and our test', {
    x: 7.08,
    y: 3.33,
    w: 5.5,
    h: 0.28,
    fs: 12.5,
    bold: true,
    color: C.ORANGE_DARK,
    valign: 'middle',
  });
  const risks = [
    ['Cannibalisation', 'A twice-a-day orderer pays ₹1,055 in fee, here ₹360. Track renewals and extra orders per subscriber.'],
    ['Same price as local tiffin', '₹50–67 a meal today. Win on FSSAI number, ratings, one price, pause and refund.'],
    ['Kitchen quality, FSSAI', 'Check licences, show the FSSAI number, rate kitchens monthly, keep a backup kitchen per zone.'],
    ['GST and gig-worker levy', 'GST 5% vs 18% unresolved; levy rate not notified. Get a CA check and show the all-in price.'],
  ];
  risks.forEach((r, i) => {
    const ry = 3.72 + i * 0.72;
    if (i > 0) {
      s.addShape(S.line, { x: 7.08, y: ry - 0.09, w: 5.57, h: 0, line: { color: 'EFE4D9', width: 1 } });
    }
    s.addShape(S.ellipse, {
      x: 7.08,
      y: ry + 0.03,
      w: 0.22,
      h: 0.22,
      fill: { color: C.RED_SOFT },
      line: { color: C.RED_SOFT, width: 0 },
    });
    text(s, String(i + 1), {
      x: 7.08,
      y: ry + 0.03,
      w: 0.22,
      h: 0.22,
      fs: 7.4,
      bold: true,
      color: C.RED,
      align: 'center',
      valign: 'middle',
    });
    text(s, r[0], { x: 7.4, y: ry, w: 1.58, h: 0.52, fs: 9.3, bold: true, color: C.INK, lsm: 1.04 });
    text(s, r[1], { x: 9.04, y: ry, w: 3.6, h: 0.56, fs: 8.7, color: C.INK2, lsm: 1.06 });
  });

  footer(s, 5);
  s.addNotes(NOTES[4]);
}

const outFile = path.join(__dirname, 'Swiggy_Tiffin_Zone_v6_visual.pptx');
pptx
  .writeFile({ fileName: outFile })
  .then(() => {
    console.log('Wrote ' + outFile);
  })
  .catch((err) => {
    console.error('Failed:', err);
    process.exit(1);
  });
