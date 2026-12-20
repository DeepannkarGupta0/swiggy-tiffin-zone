import { useState } from 'react';
import Icon from '../components/Icon';
import { callTool } from '../mcp/client';
import { KITCHENS, TARGET_SIGNUPS, WEEK_MENU, FIXED_ITEMS } from '../data/dummy';
import { monthlyTotal, perMeal, getRating, fmtRating, formatRs, dropModeLabel } from '../lib/pricing';
import {
  todayISO,
  addDaysISO,
  menuIndexForISO,
  fmtLong,
  fmtShort,
  weekdayShort,
  dayLongWithDate,
} from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';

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
  const plan = state.plan;
  const currentLoc = resolveLocation(state);
  const countHere = state.waitlistCounts[currentLoc.id] ?? 0;
  const canStart =
    !!state.user && state.user.locationId === currentLoc.id && countHere >= TARGET_SIGNUPS;

  if (!plan) {
    return (
      <>
        <div className="screen-head">
          <h2>My Tiffin</h2>
          <p>Your monthly dinner plan · {currentLoc.label}</p>
        </div>
        <div className="card empty-state">
          <div className="empty-ico">
            <Icon name="bowl" size={30} />
          </div>
          <b>No active plan yet</b>
          <p>
            {canStart
              ? 'You are on the waitlist. Compare kitchens and start a dinner plan.'
              : `Join the waitlist first. The ${currentLoc.area} pilot unlocks at ${TARGET_SIGNUPS} sign-ups.`}
          </p>
          <button className="btn btn-primary" onClick={canStart ? onGoKitchens : onGoWaitlist}>
            {canStart ? 'Compare kitchens' : 'Join waitlist'}
          </button>
        </div>
      </>
    );
  }

  const kitchen = KITCHENS.find((k) => k.id === plan.kitchenId) || KITCHENS[0];
  const loc = resolveLocation(state, plan.locationId);
  const rating = getRating(kitchen, state.reviews, plan.locationId);
  const today = todayISO();
  const pausedToday = plan.pausedDates.includes(today);
  const todayMenu = WEEK_MENU[menuIndexForISO(today)];
  const total = monthlyTotal(kitchen, plan.dropMode);
  const firstName = state.user?.name ? state.user.name.split(' ')[0] : '';
  const monthEnd = addDaysISO(plan.startDate, plan.month * 60 - 1);

  async function renew() {
    if (busy) return;
    setBusy(true);
    const res = await callTool('renew_plan', {});
    setBusy(false);
    if (res.success) showToast('Renewed! Month 2 confirmed.');
    else showToast(res.error);
  }

  return (
    <>
      <div className="screen-head">
        <h2>My Tiffin</h2>
        <p>Month {plan.month} · {kitchen.name} · {dropModeLabel(plan.dropMode)}</p>
      </div>

      {justStarted && (
        <div className="started-banner">
          <div className="tick sm">
            <Icon name="check" size={16} />
          </div>
          <div className="started-txt">
            <b>You&apos;re in{firstName ? `, ${firstName}` : ''}!</b>
            <small>
              Month 1 starts {fmtLong(plan.startDate)}. First tiffin around 8:00 pm.
            </small>
          </div>
          <button className="icon-btn" onClick={onDismissBanner} aria-label="Dismiss">
            <Icon name="x" size={15} />
          </button>
        </div>
      )}

      <div className={'tonight-card' + (pausedToday ? ' is-paused' : '')}>
        <div className="tonight-top">
          <div>
            <span className="tonight-eyebrow">TONIGHT&apos;S DINNER</span>
            <b className="tonight-date">{dayLongWithDate(today)}</b>
          </div>
          <span className={'tonight-status' + (pausedToday ? ' paused' : '')}>
            {pausedToday ? 'Paused today' : 'Arriving ~8:00 pm'}
          </span>
        </div>

        <div className="tonight-kitchen">
          <span className="avatar sm" style={{ background: kitchen.color }}>
            {kitchen.id}
          </span>
          <span>
            {kitchen.name} · {dropModeLabel(plan.dropMode)}
          </span>
          <span className="dot">·</span>
          <span className="tonight-rating">
            <Icon name="star" size={12} /> {fmtRating(rating.avg)}
          </span>
        </div>

        <div className="tiffin-items">
          {FIXED_ITEMS.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <p className="tonight-sabzi">
          Today&apos;s sabzi: <b>{todayMenu.sabzi}</b>
          {kitchen.widerMenu ? ' (or Mix Veg — your pick)' : ''}
        </p>
        {pausedToday && (
          <p className="tonight-paused-note">
            <Icon name="pause" size={12} /> No delivery today. About {formatRs(perMeal(kitchen, plan.dropMode))} adjusted in your next bill.
          </p>
        )}
      </div>

      <div className="action-grid">
        <button className="action-btn" onClick={() => openSheet('pause')}>
          <span className="action-ico">
            <Icon name="pause" size={17} />
          </span>
          <b>Pause a dinner</b>
          <small>{plan.pausedDates.length ? `${plan.pausedDates.length} paused` : "1 day's notice"}</small>
        </button>
        <button className="action-btn" onClick={() => openSheet('report')}>
          <span className="action-ico">
            <Icon name="alert" size={17} />
          </span>
          <b>Missed dinner</b>
          <small>{plan.reports.length ? `${plan.reports.length} ticket` : 'Re-delivery or refund'}</small>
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
          <b>Rate {kitchen.name}</b>
          <small>Verified review</small>
        </button>
      </div>

      {(plan.pausedDates.length > 0 || plan.reports.length > 0) && (
        <div className="card">
          <b className="card-title">Updates</b>
          {plan.pausedDates.map((d) => (
            <div className="update-row" key={d}>
              <span className="up-ico">
                <Icon name="pause" size={12} />
              </span>
              <div>
                <b>
                  Paused · {weekdayShort(d)} {fmtShort(d)}
                </b>
                <small>Adjusted in next bill</small>
              </div>
            </div>
          ))}
          {plan.reports.map((t) => (
            <div className="update-row" key={t.id}>
              <span className="up-ico warn">
                <Icon name="alert" size={12} />
              </span>
              <div>
                <b>
                  Ticket {t.id} · {t.resolution === 'redelivery' ? 'Re-delivery tonight' : 'Refund to next bill'}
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
            <span>Area</span>
            <b>{loc.label}</b>
          </div>
          <div>
            <span>Kitchen</span>
            <b>
              {kitchen.name} · {distanceFor(kitchen, loc)} km
            </b>
          </div>
          <div>
            <span>Drop</span>
            <b>{dropModeLabel(plan.dropMode)}</b>
          </div>
          <div>
            <span>Monthly price</span>
            <b>
              {formatRs(total)} <small>before GST</small>
            </b>
          </div>
          <div>
            <span>Meals</span>
            <b>60 dinners · ~8:00 pm</b>
          </div>
          <div>
            <span>Started</span>
            <b>{fmtLong(plan.startDate)}</b>
          </div>
          <div>
            <span>Month {plan.month} ends</span>
            <b>{fmtLong(monthEnd)}</b>
          </div>
        </div>
      </div>

      <div className="card renew-card">
        {plan.month < 2 ? (
          <>
            <b className="card-title">Continue after month 1?</b>
            <p className="card-sub">Renew for month 2 with the same kitchen and drop mode.</p>
            <button className="btn btn-primary" onClick={renew} disabled={busy}>
              {busy ? 'Renewing…' : `Renew month 2 · ${formatRs(total)}`}
            </button>
            <p className="cta-note center">before GST · billed monthly</p>
          </>
        ) : (
          <div className="renewed">
            <div className="tick sm">
              <Icon name="check" size={16} />
            </div>
            <div>
              <b>Month 2 confirmed!</b>
              <small>Same kitchen, same 8:00 pm slot. Ends {fmtLong(addDaysISO(plan.startDate, 119))}</small>
            </div>
          </div>
        )}
      </div>

      <p className="fineprint">Dummy data · Prototype for the Food for Thought 2.0 competition · Prices before GST.</p>
    </>
  );
}
