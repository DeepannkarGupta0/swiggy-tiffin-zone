# Swiggy Tiffin Zone — Feature Prototype

**Live demo:** https://swiggy-tiffin-zone.vercel.app  
**GitHub repo:** https://github.com/DeepannkarGupta0/swiggy-tiffin-zone

A clickable **student-side prototype** of **Tiffin Zone**: a new monthly dinner-plan feature inside Swiggy for PG students with no mess. Built for the **Food for Thought 2.0** competition.

> Kitchen, price, waitlist and rating data is **dummy**. No real payments, no real Swiggy login, no backend. State is saved in the browser (`localStorage`). The "Real numbers" section on the waitlist screen uses real, cited public data.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`). Best viewed in a desktop browser — it shows as a phone frame. On a phone-sized screen it fills the screen.

Production build: `npm run build` → output in `dist/`.

## Demo flow (student journey)

1. **Location picker** — tap the area pill in the top bar (e.g. `DDU Nagar, Raipur ⌄`) to switch area: Raipur (DDU Nagar, Shankar Nagar, Pandri, Civil Lines), Jabalpur (Wright Town, Napier Town), Bhopal (Kolar Road), Indore (Vijay Nagar), or type **any custom area + city**. Waitlists, kitchen distances, reviews and ratings are per area. Location is locked while a plan is active.
2. **Waitlist** — hero + pilot progress (`29/30`). Fill name, 10-digit mobile, PG → **Join waitlist — free**. You become #30 and unlock the pilot. Expand **"The real numbers behind Tiffin Zone"** for cited data and sources.
3. **Kitchens** — compare Kitchens A, B, C. Toggle **PG door** / **Building drop** to see monthly prices change (₹3,180–3,540 before GST). FSSAI badge + live star rating on each card.
4. **Kitchen detail** — FSSAI number, weekly rotating menu (today highlighted), full price breakdown (food + delivery + ₹6/meal Swiggy fee, before GST), review preview.
5. **Start plan** — pick drop mode + start date, see the bill (with 5% vs 18% GST estimate note), **Confirm plan** (dummy checkout).
6. **My Tiffin** — tonight's dinner card, then:
   - **Pause a dinner** (needs 1 day notice; paused meals adjust in next bill)
   - **Missed dinner** → re-deliver tonight or refund to next bill (creates a support ticket)
   - **Swap kitchen** → move to another kitchen with live price + rating
   - **Renew month 2**
7. **Reviews** — per-kitchen rating summary, verified reviews, and a **write review** form (stars, quick tags, text). Subscribers of that kitchen get the **Verified subscriber** badge. Ratings update everywhere, including kitchen cards. Wrong-area reviews are never mixed: seeded written reviews belong to DDU Nagar; other areas show their own reviews (empty state until someone posts) and base rating counts.
8. **MCP log** button (bottom-right) — dark drawer showing every mock tool call (`args`, `result`, latency, time). **Reset demo data** clears everything and puts the app back to DDU Nagar with 29/30.

## Real data used in the app

Shown in the expandable **"The real numbers behind Tiffin Zone"** box on the waitlist screen:

| Fact | Source |
|---|---|
| Swiggy platform fee ₹17.58/order incl. GST (up 17% from ₹14.99); Zomato ₹14.90 before GST | Inc42 / Business Standard, Mar 2026 |
| 60 orders × ₹17.58 = ₹1,055/month in platform fees | Our calculation |
| 55% say app prices are higher than restaurants; 87% want both prices shown (79,000+ responses, 359 districts) | LocalCircles survey, Jan 2026 |
| Raipur tiffin: Fresh Tiffins ₹1,999 (mini) / ₹2,499 (regular) per month, one meal a day; Verma's Kitchen ₹1,800 lunch only, ₹3,200 lunch + dinner, ₹70 a tiffin | freshtiffins.in, tiffinxpress.in, Dec 2026 |
| Solo food delivery cost ≈ ₹55–60 per order (Elara Capital estimate) vs ~₹5–11 a meal in a batched 15–20 tiffin run (our assumption) | Business Today / Economic Times, May 2026 |
| Bolt + 99-Store (short-distance) >25% of Swiggy food delivery volume, Q2 FY27 | Swiggy Q2 FY27 results via Inc42, Oct 2026 |
| Swiggy Daily shut Sept 2020 (Entrackr); restarted before IPO; Zomato Everyday shut May 2025 | Entrackr, Moneycontrol, Business Today |

## Mock Swiggy MCP layer

All actions go through `callTool(name, args) -> { success, data }` in `src/mcp/client.js`, matching the real Swiggy MCP response shape. Handlers live in `src/mcp/tools.js`.

| Mock tool | Used for |
|---|---|
| `get_addresses` | Current selected area (default: DDU Nagar, Raipur) |
| `set_location` | Switch to a preset area or create a custom area + city |
| `search_tiffin_kitchens` | Kitchens with area distance, rating, monthly price |
| `get_kitchen_menu` | Weekly menu + both drop-mode price breakdowns |
| `get_kitchen_reviews` | Rating summary + reviews |
| `join_waitlist` | Student joins the DDU Nagar waitlist |
| `start_tiffin_plan` | Start the monthly dinner plan (dummy checkout) |
| `pause_tiffin` / `resume_tiffin` | Pause or resume a future dinner |
| `report_missed_tiffin` | Re-delivery or refund ticket |
| `swap_kitchen` | Change plan to another kitchen |
| `renew_plan` | Renew for month 2 |
| `submit_review` | Post a review (verified badge for subscribers) |

**Going real later:** Swiggy's Builders Club (free, self-serve, `localhost`) gives OAuth + the Food MCP server with tools like `get_addresses`, `search_restaurants`, menus, cart, ordering and tracking. Tiffin Zone's plan/subscription tools are mock-only for now. Because the UI only talks to `callTool`, the mock client can be replaced (or a thin adapter added) without touching the screens.

## Pitch deck

The visual v5 deck (5 slides, charts, speaker notes) is in `deck/`:

- `deck/Swiggy_Tiffin_Zone_v6_visual.pptx` and `.pdf` — final deck
- `deck/build-deck.cjs` — generates the PPTX with pptxgenjs (`cd deck && npm install && node build-deck.cjs`)

## Files

```
src/
  App.jsx                phone shell, tabs, navigation, bottom sheets, toast
  store.js               localStorage state (location, waitlists, user, plan, reviews)
  data/dummy.js          dummy kitchens, menus, areas, seed reviews, real-data facts
  lib/pricing.js         price + rating math
  lib/dates.js           local date helpers
  lib/locations.js       area helpers (resolve, distance, grouping)
  mcp/client.js          mock MCP client + call log
  mcp/tools.js           mock tool handlers
  components/            Icon, Stars, Sheet, ActionSheets, LocationSheet, McpPanel
  screens/               Waitlist, Kitchens, KitchenDetail, Join, MyTiffin, Reviews
  styles.css             all styling
```
