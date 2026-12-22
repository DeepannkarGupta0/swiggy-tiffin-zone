import { useState } from 'react';
import Icon from '../components/Icon';
import { callTool } from '../mcp/client';
import { KITCHENS, TARGET_SIGNUPS, SLOT_MENUS, FIXED_ITEMS, PLAN_DAYS } from '../data/dummy';
import { monthlyTotal, perMeal, getRating, fmtRating, formatRs, dropModeLabel } from '../lib/pricing';
import { todayISO, menuIndexForISO, fmtLong, fmtShort, weekdayShort, dayLongWithDate } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';
import { optionForPlan, planEndDate, savedMealsCount, slotInfo, mealsPerCycle } from '../lib/plan';

export default function MyTiffinScreen({
  state,
  justStarted,
  onDismissBanner,
  openSheet,
  onGoKitchens,
  onGoWaitlist,
  onRateKitchen,
  showToast,
}) {
  const [busy, setBusy] = useState(false);
  const [busySlot, setBusySlot] = useState(null);
  const plan = state.plan;
  const currentLoc = resolveLocation(state);
  const countHere = state.waitlistCounts[currentLoc.id] ?? 0;
  const canStart = !!state.user && state.user.locationId === currentLoc.id && countHere >= TARGET_SIGNUPS;

  if (!plan) {
    return (
      <>
        <div className="screen-head">
          <h2>My Tiffin</h2>
          <p>Your {PLAN_DAYS}-day tiffin plan · {currentLoc.label}</p>
        </div>
        <div className="card empty-state">
          <div className="empty-ico">
            <Icon name="bowl" size={30} />
          </div>
          <b>No active plan yet</b>
          <p>
            {canStart
              ? 'You are on the waitlist. Compare kitchens and start your 30-day tiffin plan.'
              : `Join the waitlist first. The ${currentLoc.area} pilot unlocks at ${TARGET_SIGNUPS} sign-ups.`}
          </p>
          <button className="btn btn-primary" onClick={canStart ? onGoKitchens : onGoWaitlist}>
            {canStart ? 'Compare kitchens' : 'Join waitlist'}
          </button>
        </div>
      </>
    );
  }

  const opt = optionForPlan(plan);
  const slots = plan.slots?.length ? plan.slots : opt.slots;
  const kitchen = KITCHENS.find((k) => k.id === plan.kitchenId) || KITCHENS[0];
  const loc = resolveLocation(state, plan.locationId);
  const rating = getRating(kitchen, state.reviews, plan.locationId);
  const today = todayISO();
  const pausedToday = plan.pausedDates.includes(today);
  const beforeStart = today < plan.startDate;
  const dayIdx = beforeStart ? menuIndexForISO(plan.startDate) : menuIndexForISO(today);
  const planMeals = mealsPerCycle(plan);
  const total = monthlyTotal(kitchen, plan.dropMode, planMeals);
  const firstName = state.user?.name ? state.user.name.split(' ')[0] : '';
  const endDate = planEndDate(plan);
  const saved = savedMealsCount(plan);
  const skips = plan.skips || [];
  const swaps = plan.swaps || [];
  const reports = plan.reports || [];
  const pausedDates = plan.pausedDates || [];
  const dayMeals = slots.length;

  async function renew() {
    if (busy) return;
    setBusy(true);
    const res = await callTool('renew_plan', {});
    setBusy(false);
    if (res.success) showToast(`Renewed! ${planMeals} more meals added — Month 2 confirmed.`);
    else showToast(res.error);
  }

  async function undo(slot) {
    if (busySlot) return;
    setBusySlot(slot);
    const res = await callTool('undo_meal_change', { date: today, slot });
    setBusySlot(null);
    if (res.success) showToast(res.data.message);
    else showToast(res.error);
  }

  return (
    <>
      <div className="screen-head">
        <h2>My Tiffin</h2>
        <p>
          Month {plan.month} · {kitchen.short} · {opt.label}
        </p>
      </div>

      {justStarted && (
        <div className="started-banner">
          <div className="tick sm">
            <Icon name="check" size={16} />
          </div>
          <div className="started-txt">
            <b>You&apos;re in{firstName ? `, ${firstName}` : ''}!</b>
            <small>
              {plan.month === 1 ? `Your ${PLAN_DAYS}-day plan (${planMeals} meals) starts` : 'Month 2 starts'}{' '}
              {fmtLong(plan.startDate)} · {opt.label} ({opt.time}). Ends {fmtLong(endDate)}.
            </small>
          </div>
          <button className="icon-btn" onClick={onDismissBanner} aria-label="Dismiss">
            <Icon name="x" size={15} />
          </button>
        </div>
      )}

      <div className={'tonight-card today-meals-card' + (pausedToday ? ' is-paused' : '')}>
        <div className="tonight-top">
          <div>
            <span className="tonight-eyebrow">{beforeStart ? 'UPCOMING MEALS' : "TODAY'S MEALS"}</span>
            <b className="tonight-date">{beforeStart ? fmtLong(plan.startDate) : dayLongWithDate(today)}</b>
          </div>
          <span className={'tonight-status' + (pausedToday ? ' paused' : '')}>
            {beforeStart ? `Starts ${fmtShort(plan.startDate)}` : pausedToday ? 'Paused today' : opt.label}
          </span>
        </div>

        {slots.map((slot) => {
          const info = slotInfo(slot);
          const menu = SLOT_MENUS[slot][dayIdx];
          const skip = skips.find((s) => s.date === today && s.slot === slot);
          const swap = swaps.find((s) => s.date === today && s.slot === slot);
          const stateType = pausedToday ? 'paused' : skip ? skip.mode : swap ? 'swapped' : 'normal';

          return (
            <div className="meal-slot" key={slot}>
              <div className="slot-head">
                <span className="slot-chip">
                  {info.label.toUpperCase()} · {info.time}
                </span>
                {!beforeStart && stateType === 'normal' && (
                  <span className="tonight-status">Arriving {info.time}</span>
                )}
                {!beforeStart && stateType === 'paused' && <span className="tonight-status paused">Paused</span>}
                {stateType === 'skip' && <span className="tonight-status paused">Skipped · meal added to end</span>}
                {stateType === 'skip_paid' && <span className="tonight-status paused">Add-on ordered</span>}
                {stateType === 'swapped' && <span className="tonight-status swapped">Swapped with add-on</span>}
              </div>

              <div className="tonight-kitchen">
                <span className="avatar sm" style={{ background: kitchen.color }}>
                  {kitchen.short.charAt(0)}
                </span>
                <span>
                  {kitchen.name} · {dropModeLabel(plan.dropMode)}
                </span>
                <span className="dot">·</span>
                <span className="tonight-rating">
                  <Icon name="star" size={12} /> {fmtRating(rating.avg)}
                </span>
              </div>

              {stateType === 'normal' || stateType === 'paused' ? (
                <>
                  <div className="tiffin-items">
                    {FIXED_ITEMS.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <p className="tonight-sabzi">
                    {beforeStart ? 'Day 1 ' : "Today's "}sabzi: <b>{menu.sabzi}</b>
                    {kitchen.widerMenu ? ' (or Mix Veg — your pick)' : ''}
                  </p>
                </>
              ) : stateType === 'swapped' ? (
                <div className="slot-addon-info">
                  <b>{swap.addonName}</b>
                  <small>
                    Swiggy add-on · extra +{formatRs(swap.extra)} paid (dummy) · today&apos;s meal credit used
                  </small>
                </div>
              ) : (
                <div className="slot-addon-info">
                  <b>{stateType === 'skip_paid' ? skip.addonName : 'No tiffin — meal saved'}</b>
                  <small>
                    {stateType === 'skip_paid' ? `Paid ${formatRs(skip.price)} (dummy) · ` : ''}Tiffin dropped · 1 meal
                    added to the end of your plan
                  </small>
                </div>
              )}

              {!beforeStart && (
                <div className="slot-actions">
                  {stateType === 'normal' ? (
                    <button className="slot-btn" onClick={() => openSheet({ type: 'addon', slot })}>
                      <Icon name="swap" size={14} /> Don&apos;t want this? Change / Add-on
                    </button>
                  ) : stateType === 'paused' ? (
                    <span className="slot-hint">Paused meals are added to the end automatically.</span>
                  ) : (
                    <button className="slot-btn ghost" onClick={() => undo(slot)} disabled={busySlot === slot}>
                      <Icon name="reset" size={13} /> {busySlot === slot ? 'Undoing…' : 'Undo change'}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {saved > 0 && (
          <p className="today-saved-note">
            <Icon name="clock" size={13} /> {saved} saved meal{saved > 1 ? 's' : ''} added to the end · plan now ends{' '}
            {fmtLong(endDate)}
          </p>
        )}
      </div>

      <div className="action-grid">
        <button className="action-btn" onClick={() => openSheet('pause')}>
          <span className="action-ico">
            <Icon name="pause" size={17} />
          </span>
          <b>Pause a day</b>
          <small>
            {pausedDates.length ? `${pausedDates.length} day${pausedDates.length > 1 ? 's' : ''} paused` : 'Meals added to end'}
          </small>
        </button>
        <button className="action-btn" onClick={() => openSheet('report')}>
          <span className="action-ico">
            <Icon name="alert" size={17} />
          </span>
          <b>Missed meal</b>
          <small>{reports.length ? `${reports.length} ticket${reports.length > 1 ? 's' : ''}` : 'Re-delivery or refund'}</small>
        </button>
        <button className="action-btn" onClick={() => openSheet('swap')}>
          <span className="action-ico">
            <Icon name="swap" size={17} />
          </span>
          <b>Swap kitchen</b>
          <small>2 other kitchens</small>
        </button>
        <button className="action-btn" onClick={() => onRateKitchen(kitchen.id)}>
          <span className="action-ico">
            <Icon name="star" size={17} />
          </span>
          <b>Rate {kitchen.short}</b>
          <small>Verified review</small>
        </button>
      </div>

      {(pausedDates.length > 0 || skips.length > 0 || swaps.length > 0 || reports.length > 0) && (
        <div className="card">
          <b className="card-title">Updates</b>
          {pausedDates.map((d) => (
            <div className="update-row" key={'p' + d}>
              <span className="up-ico">
                <Icon name="pause" size={12} />
              </span>
              <div>
                <b>
                  Paused · {weekdayShort(d)} {fmtShort(d)}
                </b>
                <small>
                  {dayMeals} meal{dayMeals > 1 ? 's' : ''} added to the end
                </small>
              </div>
            </div>
          ))}
          {skips.map((s) => (
            <div className="update-row" key={s.id}>
              <span className="up-ico warn">
                <Icon name={s.mode === 'skip_paid' ? 'bowl' : 'pause'} size={12} />
              </span>
              <div>
                <b>
                  {s.mode === 'skip_paid'
                    ? `${s.addonName} ordered for ${slotInfo(s.slot).label.toLowerCase()} · paid ${formatRs(s.price)}`
                    : `${slotInfo(s.slot).label} skipped · 1 meal added to end`}
                </b>
                <small>
                  {fmtLong(s.date)}
                  {s.mode === 'skip_paid' ? ' · dummy payment · +1 meal to the end' : ''}
                </small>
              </div>
            </div>
          ))}
          {swaps.map((s) => (
            <div className="update-row" key={s.id}>
              <span className="up-ico">
                <Icon name="swap" size={12} />
              </span>
              <div>
                <b>
                  {slotInfo(s.slot).label} swapped · {s.addonName}
                </b>
                <small>
                  {fmtLong(s.date)} · paid extra +{formatRs(s.extra)} (dummy)
                </small>
              </div>
            </div>
          ))}
          {reports.map((t) => (
            <div className="update-row" key={t.id}>
              <span className="up-ico warn">
                <Icon name="alert" size={12} />
              </span>
              <div>
                <b>
                  Ticket {t.id} · {t.resolution === 'redelivery' ? 'Re-delivery today' : 'Refund to next bill'}
                </b>
                <small>{t.status}</small>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <b className="card-title">Plan details</b>
        <div className="detail-rows">
          <div>
            <span>Kitchen</span>
            <b>
              {kitchen.name} · {distanceFor(kitchen, loc)} km
            </b>
          </div>
          <div>
            <span>Area</span>
            <b>{loc.label}</b>
          </div>
          <div>
            <span>Drop</span>
            <b>{dropModeLabel(plan.dropMode)}</b>
          </div>
          <div>
            <span>Meals included</span>
            <b>
              {planMeals} meals{plan.month >= 2 ? ` + ${planMeals} renewed` : ''}
            </b>
          </div>
          <div>
            <span>Meals a day</span>
            <b>
              {opt.mealsPerDay}/day · {opt.label}
            </b>
          </div>
          <div>
            <span>Slots</span>
            <b>{opt.time}</b>
          </div>
          <div>
            <span>Plan price</span>
            <b>
              {formatRs(total)} <small>before GST</small>
            </b>
          </div>
          <div>
            <span>Started</span>
            <b>{fmtLong(plan.startDate)}</b>
          </div>
          <div>
            <span>{saved > 0 ? 'Ends (extended)' : 'Ends'}</span>
            <b>{fmtLong(endDate)}</b>
          </div>
          {saved > 0 && (
            <div>
              <span>Added to end</span>
              <b>
                {saved} meal{saved > 1 ? 's' : ''}
              </b>
            </div>
          )}
        </div>
      </div>

      <div className="card renew-card">
        {plan.month < 2 ? (
          <>
            <b className="card-title">Continue after month 1?</b>
            <p className="card-sub">
              Renew for month 2 — another {PLAN_DAYS} days ({planMeals} meals) with the same kitchen and slots.
            </p>
            <button className="btn btn-primary" onClick={renew} disabled={busy}>
              {busy ? 'Renewing…' : `Renew month 2 · ${formatRs(total)}`}
            </button>
            <p className="cta-note center">
              before GST · {PLAN_DAYS} more days · {planMeals} meals added
            </p>
          </>
        ) : (
          <div className="renewed">
            <div className="tick sm">
              <Icon name="check" size={16} />
            </div>
            <div>
              <b>Month 2 confirmed!</b>
              <small>
                Same kitchen, same slots. +{planMeals} meals added — ends {fmtLong(endDate)}
              </small>
            </div>
          </div>
        )}
      </div>

      <p className="fineprint">
        Dummy data · every plan runs {PLAN_DAYS} days — skipped or paused meals are added to the end · Prices before
        GST.
      </p>
    </>
  );
}
