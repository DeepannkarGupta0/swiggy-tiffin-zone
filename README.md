# Swiggy Tiffin Zone — Feature Prototype

**Live demo:** https://swiggy-tiffin-zone.vercel.app  
**GitHub repo:** https://github.com/DeepannkarGupta0/swiggy-tiffin-zone

A clickable **student-side prototype** of **Tiffin Zone**: a new **30-day tiffin plan** feature inside Swiggy for PG students with no mess. Students pick 1 or 2 meals a day (lunch ~1:00 pm / dinner ~8:00 pm):
- **Lunch + Dinner (2 meals/day)** = **60 meals** for 30 days
- **Lunch only / Dinner only (1 meal/day)** = **30 meals** for 30 days

Every plan runs **30 days max** (start date + 29 days). Price follows the meals: e.g. Annapurna Home Kitchen at PG door is ₹1,620 for 30 meals or ₹3,240 for 60 meals (before GST). Built for the **Food for Thought 2.0** competition.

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
3. **Kitchens** — compare **Annapurna Home Kitchen** (0.8 km), **Sharma Ji Home Kitchen** (1.8 km) and **Ghar Ka Swad** (3.0 km). Toggle **PG door** / **Building drop**; each card shows ₹/meal and the 30-day price range (30 meals vs 60 meals). FSSAI badge + live star rating on each card.
4. **Kitchen detail** — FSSAI number, **lunch + dinner weekly menus** (today highlighted), toggle **2 meals/day · 60 meals** vs **1 meal/day · 30 meals**, full price breakdown (food + delivery + ₹6/meal Swiggy fee, before GST), review preview.
5. **Start plan** — pick drop mode, **how you'll eat** (Lunch + Dinner = 60 meals / Lunch only = 30 meals / Dinner only = 30 meals), and start date. The **end date is auto-calculated** (always 30 days base: start + 29 days) and the bill updates with the meal count. **Confirm plan** (dummy checkout).
6. **My Tiffin** — **Today's meals** card shows each slot for today (lunch and/or dinner) with its own menu and **Change / Add-on** button:
   - **Swap with add-on** — pay only the extra (e.g. Masala Dosa +₹40) and today's meal credit is used.
   - **Skip & order paid add-on** — pay full price for the add-on dish (e.g. Chole Bhature ₹130); the tiffin is dropped and **1 meal is added to the end** of the plan (end date extends automatically).
   - **Just skip** — no add-on; the meal is added to the end.
   - **Undo change** restores the regular tiffin for that slot.
   - **Pause a day** (needs 1 day notice; all meals of that day are added to the end and the end date moves out)
   - **Missed meal** → re-deliver today or refund to next bill (creates a support ticket)
   - **Swap kitchen** → move to another kitchen with live price + rating
   - **Renew month 2** → adds another 30 days (30 or 60 meals depending on your option)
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
| `search_tiffin_kitchens` | Kitchens with area distance, rating, 30-day prices (30 or 60 meals) |
| `get_kitchen_menu` | Lunch/dinner weekly menus, meal options, add-on items + price breakdowns for 30 and 60 meals |
| `get_kitchen_reviews` | Rating summary + reviews |
| `join_waitlist` | Student joins the area waitlist |
| `start_tiffin_plan` | Start the 30-day plan with a meal option (60 meals for 2/day, 30 meals for 1/day) + start date; returns auto end date |
| `skip_meal` | Skip today's meal for a slot; 1 meal added to the end (end date extends) |
| `swap_meal_addon` | Swap today's tiffin with a Swiggy add-on, pay only the extra |
| `order_paid_addon` | Skip tiffin + order a paid add-on; meal added to the end |
| `undo_meal_change` | Restore the regular tiffin for today's slot |
| `pause_tiffin` / `resume_tiffin` | Pause or resume a future day (all its meals are added to the end) |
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
  data/dummy.js          dummy kitchens, lunch/dinner menus, meal options, add-ons, areas, reviews, real-data facts
  lib/pricing.js         price + rating math
  lib/dates.js           local date helpers
  lib/locations.js       area helpers (resolve, distance, grouping)
  lib/plan.js            60-meal plan helpers (end date, saved meals, meal options, add-ons)
  mcp/client.js          mock MCP client + call log
  mcp/tools.js           mock tool handlers
  components/            Icon, Stars, Sheet, ActionSheets, LocationSheet, McpPanel
  screens/               Waitlist, Kitchens, KitchenDetail, Join, MyTiffin, Reviews
  styles.css             all styling
```
