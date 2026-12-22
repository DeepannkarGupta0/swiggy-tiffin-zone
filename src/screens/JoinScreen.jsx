import { useState } from 'react';
import Icon from '../components/Icon';
import { callTool } from '../mcp/client';
import { KITCHENS, TARGET_SIGNUPS, PLAN_DAYS, MEAL_OPTIONS } from '../data/dummy';
import {
  monthlyTotal,
  monthlyFood,
  monthlyDelivery,
  monthlyFee,
  perMeal,
  deliveryPerMeal,
  formatRs,
  dropModeLabel,
  dropRunInfo,
} from '../lib/pricing';
import { todayISO, fmtShort, fmtLong } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';
import { mealOptionById, endDateFor } from '../lib/plan';

export default function JoinScreen({
  kitchenId,
  state,
  dropMode,
  setDropMode,
  onBack,
  onDone,
  onGoWaitlist,
  showToast,
}) {
  const kitchen = KITCHENS.find((k) => k.id === kitchenId) || KITCHENS[0];
  const loc = resolveLocation(state);
  const [startDate, setStartDate] = useState(todayISO());
  const [mealOption, setMealOption] = useState('two');
  const [busy, setBusy] = useState(false);

  const user = state.user;
  const countHere = state.waitlistCounts[loc.id] ?? 0;
  const canStart = !!user && user.locationId === loc.id && countHere >= TARGET_SIGNUPS;
  const mode = dropMode;
  const opt = mealOptionById(mealOption);
  const total = monthlyTotal(kitchen, mode, opt.meals);
  const days = opt.days;
  const validDate = startDate && startDate >= todayISO();
  const endDate = validDate ? endDateFor(startDate, mealOption) : null;
  const perDay = perMeal(kitchen, mode) * opt.mealsPerDay;

  async function confirm() {
    if (busy) return;
    if (!validDate) {
      showToast('Pick a start date from today onwards');
      return;
    }
    setBusy(true);
    const res = await callTool('start_tiffin_plan', {
      kitchenId: kitchen.id,
      dropMode: mode,
      mealOption,
      startDate,
      name: user.name,
      phone: user.phone,
      pg: user.pg,
    });
    setBusy(false);
    if (res.success) onDone(res.data);
    else showToast(res.error);
  }

  if (!canStart) {
    return (
      <>
        <button className="back-btn" onClick={onBack}>
          <Icon name="back" size={18} /> Back
        </button>
        <div className="card empty-state">
          <div className="empty-ico">
            <Icon name="users" size={28} />
          </div>
          <b>Join the waitlist in {loc.area} first</b>
          <p>
            The {loc.area} pilot unlocks at {TARGET_SIGNUPS} sign-ups. It takes 10 seconds and costs nothing.
          </p>
          <button className="btn btn-primary" onClick={onGoWaitlist}>
            Go to waitlist
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <button className="back-btn" onClick={onBack}>
        <Icon name="back" size={18} /> Back to {kitchen.name}
      </button>

      <div className="screen-head">
        <h2>Start your plan</h2>
        <p>{PLAN_DAYS}-day plan · pick 1 or 2 meals a day</p>
      </div>

      <div className="card">
        <b className="card-title">Your kitchen</b>
        <div className="kitchen-top join-kitchen">
          <span className="avatar" style={{ background: kitchen.color }}>
            {kitchen.short.charAt(0)}
          </span>
          <div className="kitchen-name">
            <b>{kitchen.name}</b>
            <small>
              <Icon name="pin" size={12} /> {distanceFor(kitchen, loc)} km from {loc.area} · {kitchen.subtitle}
            </small>
          </div>
        </div>

        <div className="segmented sm" role="tablist" aria-label="Drop mode">
          <button className={mode === 'door' ? 'on' : ''} onClick={() => setDropMode('door')}>
            PG door
          </button>
          <button className={mode === 'building' ? 'on' : ''} onClick={() => setDropMode('building')}>
            Building drop
          </button>
        </div>
        <p className="mode-note tight">
          <Icon name="users" size={13} /> {dropRunInfo(mode)}
        </p>
      </div>

      <div className="card">
        <div className="row-between">
          <b className="card-title">How you&apos;ll eat</b>
          <span className="mini-chip">{PLAN_DAYS} days max</span>
        </div>
        <p className="card-sub">
          Every plan runs {PLAN_DAYS} days. Pick 2 meals a day (60 meals) or 1 meal a day (30 meals) — the price
          changes with the number of meals.
        </p>
        <div className="meal-options">
          {MEAL_OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              className={'meal-option' + (mealOption === o.id ? ' on' : '')}
              onClick={() => setMealOption(o.id)}
            >
              <span className="meal-radio" />
              <span className="meal-option-txt">
                <b>{o.label}</b>
                <small>
                  {o.tagline} · {o.time}
                </small>
              </span>
              <span className="meal-option-days">
                <b>
                  {o.meals} meals
                </b>
                <small>{o.days} days</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <b className="card-title">Schedule &amp; student</b>
        <div className="field">
          <label htmlFor="start-date">Start date</label>
          <input
            id="start-date"
            type="date"
            min={todayISO()}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="end-date-box">
          <div className="end-date-col">
            <small>Starts</small>
            <b>{validDate ? fmtLong(startDate) : '—'}</b>
          </div>
          <span className="end-arrow">
            <Icon name="chevronRight" size={16} />
          </span>
          <div className="end-date-col right">
            <small>Ends (auto)</small>
            <b>{endDate ? fmtLong(endDate) : '—'}</b>
          </div>
          <span className="days-pill">{days} days</span>
        </div>

        <div className="detail-rows">
          <div>
            <span>Meals a day</span>
            <b>
              {opt.mealsPerDay} · {opt.label} ({opt.meals} meals)
            </b>
          </div>
          <div>
            <span>Slots</span>
            <b>{opt.time}</b>
          </div>
          <div>
            <span>Student</span>
            <b>{user.name}</b>
          </div>
          <div>
            <span>Mobile</span>
            <b>+91 {user.phone}</b>
          </div>
          <div>
            <span>Area</span>
            <b>{loc.label}</b>
          </div>
          <div>
            <span>PG / building</span>
            <b>{user.pg}</b>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row-between">
          <b className="card-title">Bill</b>
          <span className="mini-chip">{dropModeLabel(mode)}</span>
        </div>
        <div className="bill">
          <div className="bill-row">
            <span>
              Food <small>₹{kitchen.food} × {opt.meals} meals</small>
            </span>
            <b>{formatRs(monthlyFood(kitchen, opt.meals))}</b>
          </div>
          <div className="bill-row">
            <span>
              Delivery <small>₹{deliveryPerMeal(kitchen, mode)} × {opt.meals} meals</small>
            </span>
            <b>{formatRs(monthlyDelivery(kitchen, mode, opt.meals))}</b>
          </div>
          <div className="bill-row">
            <span>
              Swiggy plan fee <small>₹6 × {opt.meals} meals</small>
            </span>
            <b>{formatRs(monthlyFee(opt.meals))}</b>
          </div>
          <div className="bill-row total">
            <span>
              Per plan <small>{opt.meals} meals · {PLAN_DAYS} days · before GST</small>
            </span>
            <b>{formatRs(total)}</b>
          </div>
        </div>
        <p className="bill-note">
          {formatRs(perMeal(kitchen, mode))}/meal · {opt.label}: {formatRs(total)} for {opt.meals} meals over {days}{' '}
          days (about {formatRs(perDay)}/day). GST extra: about {formatRs(Math.round(total * 1.05))} at 5% or{' '}
          {formatRs(Math.round(total * 1.18))} at 18% (rate pending CA check).
        </p>
      </div>

      <div className="checkout-note">
        <Icon name="shield" size={15} />
        <span>
          <b>Dummy checkout</b> — no real payment. Money is collected in the app once the pilot goes live.
        </span>
      </div>

      <button className="btn btn-primary big" onClick={confirm} disabled={busy}>
        {busy ? 'Starting your plan…' : `Confirm plan · ${formatRs(total)} · ${days} days`}
      </button>
      <p className="cta-note center">
        before GST · {opt.meals} meals · {opt.label} · starts {validDate ? fmtShort(startDate) : '—'} · ends{' '}
        {endDate ? fmtShort(endDate) : '—'} · skipped meals are added to the end
      </p>
    </>
  );
}
