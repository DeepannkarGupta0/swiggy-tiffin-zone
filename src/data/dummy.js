// All data in this file is DUMMY data for the competition prototype.

export const TARGET_SIGNUPS = 30;
export const SEED_SIGNUPS = 29;
export const PLAN_MEALS = 60;
export const PLAN_DAYS = 30;
export const PLATFORM_FEE_PER_MEAL = 6;

export const DEFAULT_LOCATION_ID = 'raipur-ddu-nagar';

// Dummy serviceable areas. Distances are dummy. seedSignups = dummy pre-signups
// (29 in each area so one demo join unlocks the pilot in any area).
export const LOCATIONS = [
  {
    id: 'raipur-ddu-nagar',
    city: 'Raipur',
    area: 'DDU Nagar',
    label: 'DDU Nagar, Raipur',
    pincode: '492010',
    distances: { A: 0.8, B: 1.8, C: 3.0 },
    seedSignups: 29,
    pilotZone: true,
  },
  {
    id: 'raipur-shankar-nagar',
    city: 'Raipur',
    area: 'Shankar Nagar',
    label: 'Shankar Nagar, Raipur',
    pincode: '492007',
    distances: { A: 1.0, B: 2.0, C: 3.2 },
    seedSignups: 29,
  },
  {
    id: 'raipur-pandri',
    city: 'Raipur',
    area: 'Pandri',
    label: 'Pandri, Raipur',
    pincode: '492004',
    distances: { A: 0.7, B: 1.6, C: 2.9 },
    seedSignups: 29,
  },
  {
    id: 'raipur-civil-lines',
    city: 'Raipur',
    area: 'Civil Lines',
    label: 'Civil Lines, Raipur',
    pincode: '492001',
    distances: { A: 0.9, B: 2.0, C: 3.1 },
    seedSignups: 29,
  },
  {
    id: 'jabalpur-wright-town',
    city: 'Jabalpur',
    area: 'Wright Town',
    label: 'Wright Town, Jabalpur',
    pincode: '482002',
    distances: { A: 0.8, B: 1.7, C: 3.0 },
    seedSignups: 29,
  },
  {
    id: 'jabalpur-napier-town',
    city: 'Jabalpur',
    area: 'Napier Town',
    label: 'Napier Town, Jabalpur',
    pincode: '482001',
    distances: { A: 1.0, B: 1.9, C: 3.2 },
    seedSignups: 29,
  },
  {
    id: 'bhopal-kolar-road',
    city: 'Bhopal',
    area: 'Kolar Road',
    label: 'Kolar Road, Bhopal',
    pincode: '462042',
    distances: { A: 1.2, B: 2.2, C: 3.4 },
    seedSignups: 29,
  },
  {
    id: 'indore-vijay-nagar',
    city: 'Indore',
    area: 'Vijay Nagar',
    label: 'Vijay Nagar, Indore',
    pincode: '452010',
    distances: { A: 0.9, B: 1.8, C: 3.0 },
    seedSignups: 29,
  },
];

export function pgOptions(area) {
  return [
    `Balaji PG, ${area}`,
    `Shree Ram Boys PG, ${area}`,
    `Sai Kripa Girls PG, ${area}`,
    `Ganpati PG, ${area}`,
    `Other PG in ${area}`,
  ];
}

// Real, publicly reported numbers + sources (checked Dec 2026).
// Used in the "Real numbers" section on the waitlist screen.
export const REAL_DATA = [
  {
    stat: '₹17.58',
    label: 'Swiggy platform fee per order (incl. GST), up 17% from ₹14.99. Zomato charges ₹14.90 before GST.',
    source: 'Inc42 · Business Standard · Mar 2026',
    url: 'https://inc42.com/buzz/swiggy-raises-platform-fee-to-%E2%82%B917-58-after-zomatos-hike',
  },
  {
    stat: '₹1,055',
    label: 'Platform fee alone for 60 orders a month at ₹17.58 (our calculation: 60 × ₹17.58).',
    source: 'Our calculation',
    url: null,
  },
  {
    stat: '55%',
    label: 'App users say food prices on apps are higher than at restaurants. 87% want both prices shown.',
    source: 'LocalCircles survey, 79,000+ responses, Jan 2026',
    url: 'https://localcircles.com/a/press/page/food-aggregator-survey-jan-2026',
  },
  {
    stat: '₹1,999–2,499',
    label: 'One meal a day monthly veg tiffin in Raipur (Fresh Tiffins). Verma’s Kitchen: ₹1,800 lunch only; ₹3,200 lunch + dinner.',
    source: 'freshtiffins.in · tiffinxpress.in · Dec 2026',
    url: 'https://freshtiffins.in',
  },
  {
    stat: '₹55–60',
    label: 'Estimated delivery cost of a standard solo food delivery order. A batched tiffin run costs about ₹5–11 a meal.',
    source: 'Elara Capital estimate via Business Today · May 2026',
    url: 'https://businesstoday.in/india/story/why-your-swiggy-zomato-order-may-get-costlier-now-heres-the-math-532426-2026-05-20',
  },
  {
    stat: '25%+',
    label: 'Of Swiggy food delivery volume now comes from short-distance orders (Bolt and 99-Store), Q2 FY27.',
    source: 'Swiggy Q2 FY27 results via Inc42 · Oct 2026',
    url: 'https://inc42.com/buzz/swiggy-q2-loss-narrows-16-yoy-to-%E2%82%B9922-cr-revenue-jumps-36',
  },
];

export const FIXED_ITEMS = ['Rice', '3 rotis', 'Dal', 'Sabzi', 'Salad'];

// Meal slots. Times are dummy display times.
export const MEAL_SLOTS = {
  lunch: { id: 'lunch', label: 'Lunch', time: '~1:00 pm' },
  dinner: { id: 'dinner', label: 'Dinner', time: '~8:00 pm' },
};

// Every plan runs 30 days max. The student chooses how many meals a day:
// 2 meals/day = 60 meals; 1 meal/day = 30 meals. Price follows the meal count.
export const MEAL_OPTIONS = [
  {
    id: 'two',
    label: 'Lunch + Dinner',
    tagline: '2 meals a day',
    slots: ['lunch', 'dinner'],
    mealsPerDay: 2,
    meals: 60,
    time: '~1:00 pm & ~8:00 pm',
    days: 30,
  },
  {
    id: 'lunch',
    label: 'Lunch only',
    tagline: '1 meal a day',
    slots: ['lunch'],
    mealsPerDay: 1,
    meals: 30,
    time: '~1:00 pm',
    days: 30,
  },
  {
    id: 'dinner',
    label: 'Dinner only',
    tagline: '1 meal a day',
    slots: ['dinner'],
    mealsPerDay: 1,
    meals: 30,
    time: '~8:00 pm',
    days: 30,
  },
];

// Week starts on Monday for display. JS getDay(): Sun=0 ... Sat=6.
export const SLOT_MENUS = {
  lunch: [
    { day: 'Mon', sabzi: 'Bhindi Masala' },
    { day: 'Tue', sabzi: 'Mix Veg' },
    { day: 'Wed', sabzi: 'Chole' },
    { day: 'Thu', sabzi: 'Aloo Gobi' },
    { day: 'Fri', sabzi: 'Kadhi Pakora' },
    { day: 'Sat', sabzi: 'Matar Paneer' },
    { day: 'Sun', sabzi: 'Rajma Masala' },
  ],
  dinner: [
    { day: 'Mon', sabzi: 'Aloo Gobi' },
    { day: 'Tue', sabzi: 'Bhindi Masala' },
    { day: 'Wed', sabzi: 'Matar Paneer' },
    { day: 'Thu', sabzi: 'Rajma Masala' },
    { day: 'Fri', sabzi: 'Mix Veg' },
    { day: 'Sat', sabzi: 'Chole' },
    { day: 'Sun', sabzi: 'Kadhi Pakora' },
  ],
};

// Dummy Swiggy add-on dishes. Partner kitchen menus are fixed; the student can
// swap the tiffin for an add-on (pay the extra) or skip the tiffin (meal is added
// to the end) and order a paid add-on in the same slot.
export const ADDON_ITEMS = [
  { id: 'dosa', name: 'Masala Dosa', price: 120, swapExtra: 40, desc: 'Crisp dosa, potato masala, sambar & chutney' },
  { id: 'burger', name: 'Veg Burger + Fries', price: 160, swapExtra: 60, desc: 'Aloo tikki burger with peri-peri fries' },
  { id: 'chole', name: 'Chole Bhature', price: 130, swapExtra: 50, desc: '2 bhature, chole, onion & pickle' },
  { id: 'paneer', name: 'Paneer Wrap', price: 140, swapExtra: 55, desc: 'Tandoori paneer, onion and mint mayo roll' },
];

export const REVIEW_TAGS = ['Taste', 'Portion', 'Freshness', 'Hygiene', 'On-time'];

export const KITCHENS = [
  {
    id: 'A',
    name: 'Annapurna Home Kitchen',
    short: 'Annapurna',
    subtitle: 'Nearest to the PG cluster',
    distanceKm: 0.8,
    food: 42,
    delivery: { door: 6, building: 5 },
    fssai: 'FSSAI 12226014000123',
    baseCount: 115,
    baseSum: 530,
    tags: ['Veg only', '30–40 tiffins/day', 'Rated monthly'],
    widerMenu: false,
    color: '#FC8019',
  },
  {
    id: 'B',
    name: 'Sharma Ji Home Kitchen',
    short: 'Sharma Ji',
    subtitle: 'Family-run, home-style',
    distanceKm: 1.8,
    food: 42,
    delivery: { door: 8, building: 6 },
    fssai: 'FSSAI 12226014000456',
    baseCount: 70,
    baseSum: 301,
    tags: ['Veg only', '30–40 tiffins/day', 'Rated monthly'],
    widerMenu: false,
    color: '#2E8B57',
  },
  {
    id: 'C',
    name: 'Ghar Ka Swad',
    short: 'Ghar Ka Swad',
    subtitle: 'Wider menu · pick 1 of 2 sabzis',
    distanceKm: 3.0,
    food: 42,
    delivery: { door: 11, building: 9 },
    fssai: 'FSSAI 12226014000789',
    baseCount: 45,
    baseSum: 185,
    tags: ['Veg · wider menu', 'Backup kitchen', 'Rated monthly'],
    widerMenu: true,
    color: '#7C3AED',
  },
];

export const SEED_REVIEWS = [
  // Kitchen A
  {
    id: 'rev-a1',
    kitchenId: 'A',
    author: 'Rohit K.',
    stars: 5,
    tags: ['Taste', 'Portion', 'On-time'],
    text: 'Dal and sabzi taste like home. Rotis were still soft at 8 pm. Enough for one hungry student.',
    date: '2026-12-18',
    verified: true,
  },
  {
    id: 'rev-a2',
    kitchenId: 'A',
    author: 'Priya S.',
    stars: 4,
    tags: ['Hygiene', 'Freshness'],
    text: 'Clean packing and fresh salad every day. The sabzi is a little salty for my taste.',
    date: '2026-12-12',
    verified: true,
  },
  {
    id: 'rev-a3',
    kitchenId: 'A',
    author: 'Aman V.',
    stars: 5,
    tags: ['On-time', 'Taste'],
    text: 'Tiffin reached my PG door at 8:05 almost every day for two weeks. Zero stress.',
    date: '2026-12-05',
    verified: true,
  },
  {
    id: 'rev-a4',
    kitchenId: 'A',
    author: 'Sneha M.',
    stars: 4,
    tags: ['Portion'],
    text: 'Good food. Would love one extra roti on gym days.',
    date: '2026-11-28',
    verified: true,
  },
  // Kitchen B
  {
    id: 'rev-b1',
    kitchenId: 'B',
    author: 'Vikas T.',
    stars: 5,
    tags: ['Taste', 'Portion'],
    text: 'Thursday rajma is the best day of the week. Portion is generous.',
    date: '2026-12-15',
    verified: true,
  },
  {
    id: 'rev-b2',
    kitchenId: 'B',
    author: 'Neha R.',
    stars: 4,
    tags: ['Hygiene', 'Freshness'],
    text: 'Nicely packed, never leaked. Menu repeats every week but that is fine for the price.',
    date: '2026-12-09',
    verified: true,
  },
  {
    id: 'rev-b3',
    kitchenId: 'B',
    author: 'Karan D.',
    stars: 3,
    tags: ['On-time'],
    text: 'Food is good, but two days it came around 8:40 instead of 8:00.',
    date: '2026-12-01',
    verified: true,
  },
  // Kitchen C
  {
    id: 'rev-c1',
    kitchenId: 'C',
    author: 'Simran K.',
    stars: 4,
    tags: ['Hygiene', 'Freshness'],
    text: 'Wider menu is a real plus, you can pick between two sabzis. A bit far, so building drop is better.',
    date: '2026-12-14',
    verified: true,
  },
  {
    id: 'rev-c2',
    kitchenId: 'C',
    author: 'Mohit B.',
    stars: 4,
    tags: ['Taste'],
    text: 'Tastes good and packing is neat. Slightly more expensive than the nearer kitchens.',
    date: '2026-12-06',
    verified: true,
  },
  {
    id: 'rev-c3',
    kitchenId: 'C',
    author: 'Ananya P.',
    stars: 4,
    tags: ['Portion'],
    text: 'Filling portions. Paneer day is my favourite.',
    date: '2026-11-27',
    verified: true,
  },
].map((r) => ({ ...r, locationId: DEFAULT_LOCATION_ID }));
