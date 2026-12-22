import { useState } from 'react';
import Icon from '../components/Icon';
import { Stars } from '../components/Stars';
import { callTool } from '../mcp/client';
import { KITCHENS, TARGET_SIGNUPS, PLAN_DAYS, SLOT_MENUS, FIXED_ITEMS } from '../data/dummy';
import {
  monthlyTotal,
  monthlyFood,
  monthlyDelivery,
  monthlyFee,
  perMeal,
  deliveryPerMeal,
  getRating,
  fmtRating,
  formatRs,
  dropModeLabel,
  dropRunInfo,
} from '../lib/pricing';
import { todayISO, menuIndexForISO, fmtLong } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';
import { mealsPerCycle } from '../lib/plan';

export default function KitchenDetailScreen({
  kitchenId,
  state,
  dropMode,
  setDropMode,
  onBack,
  onJoin,
  onReadReviews,
  onWriteReview,
  onGoWaitlist,
  onGoMyTiffin,
  showToast,
}) {
  const [busy, setBusy] = useState(false);
  const [menuSlot, setMenuSlot] = useState('dinner');
  const [priceMode, setPriceMode] = useState('two');
  const kitchen = KITCHENS.find((k) => k.id === kitchenId) || KITCHENS[0];
  const loc = resolveLocation(state);
  const rating = getRating(kitchen, state.reviews, loc.id);
  const plan = state.plan;
  const isMine = plan?.kitchenId === kitchen.id;
  const countHere = state.waitlistCounts[loc.id] ?? 0;
  const canStart = !!state.user && state.user.locationId === loc.id && countHere >= TARGET_SIGNUPS;
  const mode = plan ? plan.dropMode : dropMode;
  const todayIdx = menuIndexForISO(todayISO());
  const effectiveMeals = plan ? mealsPerCycle(plan) : priceMode === 'single' ? 30 : 60;
  const total = monthlyTotal(kitchen, mode, effectiveMeals);
  const previewReviews = state.reviews
    .filter((r) => r.kitchenId === kitchen.id && r.locationId === loc.id)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  async function swap() {
    if (busy) return;
    setBusy(true);
    const res = await callTool('swap_kitchen', { kitchenId: kitchen.id });
    setBusy(false);
    if (res.success) showToast(`${res.data.message} · ${res.data.pricing.monthlyLabel} for ${PLAN_DAYS} days`);
    else showToast(res.error);
  }

  return (
    <>
      <button className="back-btn" onClick={onBack}>
        <Icon name="back" size={18} /> All kitchens
      </button>

      <div className="card detail-head">
        <div className="kitchen-top">
          <span className="avatar lg" style={{ background: kitchen.color }}>
            {kitchen.short.charAt(0)}
          </span>
          <div className="kitchen-name">
            <b>
              {kitchen.name} {isMine && <span className="mine-chip">Your kitchen</span>}
            </b>
            <small>
              <Icon name="pin" size={12} /> {distanceFor(kitchen, loc)} km from {loc.area} · {kitchen.subtitle}
            </small>
            <div className="stars-line">
              <Stars value={rating.avg} size={13} />
              <b>{fmtRating(rating.avg)}</b>
              <small>({rating.count} ratings in {loc.area})</small>
            </div>
          </div>
        </div>
        <div className="kitchen-tags">
          <span className="fssai-chip">
            <Icon name="shield" size={11} /> {kitchen.fssai}
          </span>
          {kitchen.tags.map((t) => (
            <span key={t} className="tag-chip">
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row-between">
          <b className="card-title">Plan price</b>
          <span className="mini-chip">
            {effectiveMeals} meals · {PLAN_DAYS} days
          </span>
        </div>

        {!plan ? (
          <>
            <div className="segmented sm" role="tablist" aria-label="Meals a day">
              <button className={priceMode === 'two' ? 'on' : ''} onClick={() => setPriceMode('two')}>
                2 meals/day · 60 meals
              </button>
              <button className={priceMode === 'single' ? 'on' : ''} onClick={() => setPriceMode('single')}>
                1 meal/day · 30 meals
              </button>
            </div>
            <div className="segmented sm" role="tablist" aria-label="Drop mode">
              <button className={dropMode === 'door' ? 'on' : ''} onClick={() => setDropMode('door')}>
                PG door
              </button>
              <button className={dropMode === 'building' ? 'on' : ''} onClick={() => setDropMode('building')}>
                Building drop
              </button>
            </div>
            <p className="mode-note tight">
              <Icon name="users" size={13} /> {dropRunInfo(dropMode)}
            </p>
          </>
        ) : (
          <p className="mode-note tight">
            <Icon name="users" size={13} /> Your plan uses {dropModeLabel(plan.dropMode)} drop ·{' '}
            {plan.mealsPerDay}/day
          </p>
        )}

        <div className="bill">
          <div className="bill-row">
            <span>
              Food <small>₹{kitchen.food} × {effectiveMeals} meals</small>
            </span>
            <b>{formatRs(monthlyFood(kitchen, effectiveMeals))}</b>
          </div>
          <div className="bill-row">
            <span>
              Delivery · {dropModeLabel(mode)}{' '}
              <small>₹{deliveryPerMeal(kitchen, mode)} × {effectiveMeals} meals</small>
            </span>
            <b>{formatRs(monthlyDelivery(kitchen, mode, effectiveMeals))}</b>
          </div>
          <div className="bill-row">
            <span>
              Swiggy plan fee <small>₹6 × {effectiveMeals} meals</small>
            </span>
            <b>{formatRs(monthlyFee(effectiveMeals))}</b>
          </div>
          <div className="bill-row total">
            <span>
              Per plan <small>{PLAN_DAYS} days · before GST</small>
            </span>
            <b>{formatRs(total)}</b>
          </div>
        </div>
        <p className="bill-note">
          {formatRs(perMeal(kitchen, mode))} per meal · every plan runs {PLAN_DAYS} days: 1 meal/day = 30 meals, 2
          meals/day = 60 meals. GST extra (5% or 18%, rate pending CA check) · Delivery charged at cost, never below it.
        </p>
      </div>

      <div className="card">
        <div className="row-between">
          <b className="card-title">Weekly menu</b>
          <span className="mini-chip">Fixed rotating</span>
        </div>
        <div className="segmented sm" role="tablist" aria-label="Menu slot">
          <button className={menuSlot === 'lunch' ? 'on' : ''} onClick={() => setMenuSlot('lunch')}>
            Lunch · ~1:00 pm
          </button>
          <button className={menuSlot === 'dinner' ? 'on' : ''} onClick={() => setMenuSlot('dinner')}>
            Dinner · ~8:00 pm
          </button>
        </div>
        <p className="card-sub menu-sub">
          Every {menuSlot}: {FIXED_ITEMS.join(' · ')}
          {kitchen.widerMenu ? ' · pick 1 of 2 sabzis' : ''}.
        </p>
        <div className="menu-list">
          {SLOT_MENUS[menuSlot].map((m, i) => (
            <div className={'menu-row' + (i === todayIdx ? ' today' : '')} key={m.day}>
              <span className="menu-day">
                {m.day}
                {i === todayIdx && <em>Today</em>}
              </span>
              <span className="menu-sabzi">{m.sabzi}</span>
              {kitchen.widerMenu && <span className="pick-two">+1 choice</span>}
            </div>
          ))}
        </div>
        <p className="bill-note">
          Kitchen menus are fixed. Don&apos;t want a meal? Swap it with a Swiggy add-on or skip it — the meal is added
          to the end of your plan.
        </p>
      </div>

      <div className="card">
        <div className="row-between">
          <b className="card-title">Reviews</b>
          <button className="link-btn" onClick={() => onReadReviews(kitchen.id)}>
            Read all
          </button>
        </div>
        <div className="rating-summary">
          <b className="big-rating">{fmtRating(rating.avg)}</b>
          <div className="rating-summary-txt">
            <Stars value={rating.avg} size={15} />
            <small>{rating.count} ratings in {loc.area} · verified subscribers</small>
          </div>
          <button className="btn btn-sm btn-soft" onClick={() => onWriteReview(kitchen.id)}>
            Write
          </button>
        </div>
        {previewReviews.length === 0 && (
          <p className="empty-reviews">No written reviews in {loc.area} yet. Be the first subscriber to rate {kitchen.name}.</p>
        )}
        {previewReviews.map((r) => (
          <div className="review-mini" key={r.id}>
            <div className="review-mini-top">
              <b>{r.author}</b>
              {r.verified && (
                <span className="verified-chip">
                  <Icon name="check" size={10} /> Verified
                </span>
              )}
              <span className="review-date">{fmtLong(r.date)}</span>
            </div>
            <Stars value={r.stars} size={12} />
            {r.text && <p>{r.text}</p>}
          </div>
        ))}
      </div>

      <div className="detail-cta">
        {isMine ? (
          <button className="btn btn-primary" onClick={onGoMyTiffin}>
            <Icon name="bowl" size={18} /> Go to My Tiffin
          </button>
        ) : plan ? (
          <>
            <button className="btn btn-primary" onClick={swap} disabled={busy}>
              <Icon name="swap" size={18} />
              {busy ? 'Swapping…' : `Swap to ${kitchen.name} · ${formatRs(total)} / ${PLAN_DAYS} days`}
            </button>
            <p className="cta-note">
              Same drop mode ({dropModeLabel(plan.dropMode)}). Your {PLAN_DAYS}-day plan price updates right away.
            </p>
          </>
        ) : canStart ? (
          <>
            <button className="btn btn-primary" onClick={() => onJoin(kitchen.id)}>
              Join with {kitchen.name} · from {formatRs(monthlyTotal(kitchen, mode, 30))}
            </button>
            <p className="cta-note">
              before GST · {PLAN_DAYS}-day plan · 30 meals (1/day) or 60 meals (2/day) in {loc.area} · choose in next
              step
            </p>
          </>
        ) : (
          <>
            <button className="btn btn-primary" onClick={onGoWaitlist}>
              Join waitlist to unlock this kitchen
            </button>
            <p className="cta-note">Pilot unlocks at {TARGET_SIGNUPS} sign-ups in {loc.area}.</p>
          </>
        )}
      </div>

      <p className="fineprint">
        Every plan runs {PLAN_DAYS} days · 1 meal/day = 30 meals, 2 meals/day = 60 meals · swap with a Swiggy add-on or
        skip a meal and it is added to the end. Kitchens, menus and prices are dummy data for the prototype.
      </p>
    </>
  );
}
