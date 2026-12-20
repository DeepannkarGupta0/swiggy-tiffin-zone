import { useState } from 'react';
import Icon from '../components/Icon';
import { callTool } from '../mcp/client';
import { KITCHENS, TARGET_SIGNUPS, PLAN_MEALS } from '../data/dummy';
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
import { todayISO, addDaysISO, fmtShort } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';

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
  const [startDate, setStartDate] = useState(addDaysISO(todayISO(), 1));
  const [busy, setBusy] = useState(false);

  const user = state.user;
  const countHere = state.waitlistCounts[loc.id] ?? 0;
  const canStart = !!user && user.locationId === loc.id && countHere >= TARGET_SIGNUPS;
  const mode = dropMode;
  const total = monthlyTotal(kitchen, mode);

  async function confirm() {
    if (busy) return;
    if (!startDate || startDate < todayISO()) {
      showToast('Pick a start date from today onwards');
      return;
    }
    setBusy(true);
    const res = await callTool('start_tiffin_plan', {
      kitchenId: kitchen.id,
      dropMode: mode,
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
        <p>One monthly plan · dinner only · {PLAN_MEALS} meals</p>
      </div>

      <div className="card">
        <b className="card-title">Your kitchen</b>
        <div className="kitchen-top join-kitchen">
          <span className="avatar" style={{ background: kitchen.color }}>
            {kitchen.id}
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
        <div className="detail-rows">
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
          <div>
            <span>Slot</span>
            <b>Dinner · ~8:00 pm</b>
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
              Food <small>₹{kitchen.food} × {PLAN_MEALS}</small>
            </span>
            <b>{formatRs(monthlyFood(kitchen))}</b>
          </div>
          <div className="bill-row">
            <span>
              Delivery <small>₹{deliveryPerMeal(kitchen, mode)} × {PLAN_MEALS}</small>
            </span>
            <b>{formatRs(monthlyDelivery(kitchen, mode))}</b>
          </div>
          <div className="bill-row">
            <span>
              Swiggy plan fee <small>₹6 × {PLAN_MEALS}</small>
            </span>
            <b>{formatRs(monthlyFee())}</b>
          </div>
          <div className="bill-row total">
            <span>
              Per month <small>before GST</small>
            </span>
            <b>{formatRs(total)}</b>
          </div>
        </div>
        <p className="bill-note">
          {formatRs(perMeal(kitchen, mode))} per meal · GST extra: about {formatRs(Math.round(total * 1.05))} at 5% or{' '}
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
        {busy ? 'Starting your plan…' : `Confirm plan · ${formatRs(total)}/mo`}
      </button>
      <p className="cta-note center">
        before GST · {PLAN_MEALS} dinners · starts {fmtShort(startDate)} · pause anytime with 1 day&apos;s notice
      </p>
    </>
  );
}
