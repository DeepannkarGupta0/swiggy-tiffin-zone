import { useState } from 'react';
import Sheet from './Sheet';
import Icon from './Icon';
import { callTool } from '../mcp/client';
import { KITCHENS, SLOT_MENUS, FIXED_ITEMS, ADDON_ITEMS } from '../data/dummy';
import { monthlyTotal, perMeal, getRating, fmtRating, formatRs, dropModeLabel } from '../lib/pricing';
import { todayISO, addDaysISO, fmtLong, fmtShort, weekdayLong, weekdayShort, menuIndexForISO } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';
import { slotInfo, planEndDate, mealsPerCycle } from '../lib/plan';

export function PauseSheet({ state, close, showToast }) {
  const plan = state.plan;
  const days = [1, 2, 3, 4, 5].map((n) => addDaysISO(todayISO(), n));
  const dayMeals = plan.slots?.length || 1;

  async function toggle(date, isPaused) {
    const res = await callTool(isPaused ? 'resume_tiffin' : 'pause_tiffin', { date });
    if (res.success) {
      showToast(
        isPaused
          ? `Resumed for ${weekdayShort(date)} ${fmtShort(date)}`
          : `Paused ${weekdayShort(date)} ${fmtShort(date)} · ${dayMeals} meal${dayMeals > 1 ? 's' : ''} added to the end`
      );
    } else {
      showToast(res.error);
    }
  }

  return (
    <Sheet title="Pause a day" onClose={close}>
      <p className="sheet-note">
        Needs at least <b>1 day&apos;s notice</b>. Paused meals are not lost — they are added to the end of your plan,
        so your <b>end date moves out automatically</b>.
      </p>
      <div className="pause-list">
        {days.map((d) => {
          const isPaused = plan.pausedDates.includes(d);
          return (
            <div className={'pause-row' + (isPaused ? ' paused' : '')} key={d}>
              <div>
                <b>{weekdayLong(d)}</b>
                <span>{fmtLong(d)}</span>
              </div>
              <button
                className={'btn btn-sm ' + (isPaused ? 'btn-ghost' : 'btn-soft')}
                onClick={() => toggle(d, isPaused)}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            </div>
          );
        })}
      </div>
      <p className="sheet-fine">
        Today&apos;s meals are already planned, so the earliest pause is tomorrow. Pausing a day saves all{' '}
        {dayMeals} meal{dayMeals > 1 ? 's' : ''} of that day.
      </p>
      <button className="btn btn-primary" onClick={close}>
        Done
      </button>
    </Sheet>
  );
}

export function ReportSheet({ state, close, showToast }) {
  const plan = state.plan;
  const kitchen = KITCHENS.find((k) => k.id === plan.kitchenId) || KITCHENS[0];
  const today = todayISO();
  const existing = plan.reports.find((r) => r.date === today);

  async function report(resolution) {
    const res = await callTool('report_missed_tiffin', { resolution });
    if (res.success) showToast(`Ticket ${res.data.ticket.id} raised`);
    else showToast(res.error);
  }

  return (
    <Sheet title="Report a missed meal" onClose={close}>
      {existing ? (
        <div className="report-done">
          <div className="tick">
            <Icon name="check" size={22} />
          </div>
          <b>Already reported for today</b>
          <p>
            Ticket <b>{existing.id}</b> ·{' '}
            {existing.resolution === 'redelivery' ? 'Re-delivery today' : 'Refund to next bill'}
          </p>
          <span className="status-pill">{existing.status}</span>
          <button className="btn btn-primary" onClick={close}>
            Okay
          </button>
        </div>
      ) : (
        <>
          <p className="sheet-note">
            Your meal for <b>{fmtLong(today)}</b> has not arrived? Choose what you want. No refund for taste or skips.
          </p>
          <button className="option-card" onClick={() => report('redelivery')}>
            <span className="option-ico">
              <Icon name="swap" size={18} />
            </span>
            <span>
              <b>Re-deliver today</b>
              <small>Rider brings a fresh tiffin in the next batched run</small>
            </span>
          </button>
          <button className="option-card" onClick={() => report('refund')}>
            <span className="option-ico">
              <Icon name="reset" size={18} />
            </span>
            <span>
              <b>Refund to next bill</b>
              <small>About {formatRs(perMeal(kitchen, plan.dropMode))} adjusted in your next monthly bill</small>
            </span>
          </button>
        </>
      )}
    </Sheet>
  );
}

export function SwapSheet({ state, close, showToast }) {
  const plan = state.plan;
  const mode = plan.dropMode;
  const planMeals = mealsPerCycle(plan);
  const options = KITCHENS.filter((k) => k.id !== plan.kitchenId);

  async function swap(id) {
    const res = await callTool('swap_kitchen', { kitchenId: id });
    if (res.success) {
      showToast(`${res.data.message} · ${res.data.pricing.monthlyLabel} for 30 days`);
      close();
    } else {
      showToast(res.error);
    }
  }

  const loc = resolveLocation(state, plan.locationId);

  return (
    <Sheet title="Swap kitchen" onClose={close}>
      <p className="sheet-note">
        Move to another verified kitchen. Same drop mode (<b>{dropModeLabel(mode)}</b>), new price from the next plan.
      </p>
      {options.map((k) => {
        const r = getRating(k, state.reviews, plan.locationId);
        return (
          <div className="swap-row" key={k.id}>
            <span className="avatar sm" style={{ background: k.color }}>
              {k.short.charAt(0)}
            </span>
            <div className="swap-info">
              <b>{k.name}</b>
              <small>
                {distanceFor(k, loc)} km · ★ {fmtRating(r.avg)} ({r.count})
              </small>
              <small>
                {formatRs(perMeal(k, mode))}/meal · {formatRs(monthlyTotal(k, mode, planMeals))} for 30 days (
                {planMeals} meals)
              </small>
            </div>
            <button className="btn btn-sm btn-soft" onClick={() => swap(k.id)}>
              Swap
            </button>
          </div>
        );
      })}
    </Sheet>
  );
}

export function AddonSheet({ state, slot, close, showToast }) {
  const plan = state.plan;
  const info = slotInfo(slot);
  const today = todayISO();
  const [busy, setBusy] = useState(false);
  const menu = SLOT_MENUS[slot]?.[menuIndexForISO(today)];

  async function act(tool, args) {
    if (busy) return;
    setBusy(true);
    const res = await callTool(tool, args);
    setBusy(false);
    if (res.success) {
      showToast(res.data.message);
      close();
    } else {
      showToast(res.error);
    }
  }

  return (
    <Sheet title={`Change today's ${info.label.toLowerCase()}`} onClose={close}>
      <p className="sheet-note">
        Today&apos;s fixed tiffin ({info.time}): <b>{FIXED_ITEMS.join(' · ')}</b> with <b>{menu?.sabzi}</b>. Partner
        kitchen menus can&apos;t be changed — swap it or order a Swiggy add-on instead.
      </p>

      {ADDON_ITEMS.map((item) => (
        <div className="addon-card" key={item.id}>
          <div className="addon-top">
            <div className="addon-info">
              <b>{item.name}</b>
              <small>{item.desc}</small>
            </div>
            <span className="addon-price">₹{item.price}</span>
          </div>
          <div className="addon-btns">
            <button
              className="btn btn-sm btn-primary"
              disabled={busy}
              onClick={() => act('swap_meal_addon', { date: today, slot, addonId: item.id })}
            >
              Swap · pay +₹{item.swapExtra}
            </button>
            <button
              className="btn btn-sm btn-ghost"
              disabled={busy}
              onClick={() => act('order_paid_addon', { date: today, slot, addonId: item.id })}
            >
              Order · pay ₹{item.price} <span className="btn-sub">meal saved</span>
            </button>
          </div>
        </div>
      ))}

      <button
        className="btn btn-ghost"
        disabled={busy}
        onClick={() => act('skip_meal', { date: today, slot })}
      >
        <Icon name="pause" size={16} /> Just skip this meal — no add-on (meal added to end)
      </button>

      <p className="sheet-fine">
        Dummy payments. <b>Swap</b> uses today&apos;s meal credit and you pay only the extra. <b>Order</b> keeps your
        meal and adds 1 meal to the end of the plan. Current plan end: {fmtLong(planEndDate(plan))}.
      </p>
    </Sheet>
  );
}
