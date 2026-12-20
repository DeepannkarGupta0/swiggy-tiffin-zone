import Sheet from './Sheet';
import Icon from './Icon';
import { callTool } from '../mcp/client';
import { KITCHENS } from '../data/dummy';
import { monthlyTotal, perMeal, getRating, fmtRating, formatRs, dropModeLabel } from '../lib/pricing';
import { todayISO, addDaysISO, fmtLong, fmtShort, weekdayLong, weekdayShort } from '../lib/dates';
import { resolveLocation, distanceFor } from '../lib/locations';

export function PauseSheet({ state, close, showToast }) {
  const plan = state.plan;
  const days = [1, 2, 3, 4, 5].map((n) => addDaysISO(todayISO(), n));

  async function toggle(date, isPaused) {
    const res = await callTool(isPaused ? 'resume_tiffin' : 'pause_tiffin', { date });
    if (res.success) {
      showToast(
        isPaused
          ? `Resumed for ${weekdayShort(date)} ${fmtShort(date)}`
          : `Paused for ${weekdayShort(date)} ${fmtShort(date)}`
      );
    } else {
      showToast(res.error);
    }
  }

  return (
    <Sheet title="Pause a dinner" onClose={close}>
      <p className="sheet-note">
        Needs at least <b>1 day&apos;s notice</b>. A paused dinner is adjusted in your next bill.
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
      <p className="sheet-fine">Today&apos;s dinner is already in the kitchen, so the earliest pause is tomorrow.</p>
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
    <Sheet title="Report a missed dinner" onClose={close}>
      {existing ? (
        <div className="report-done">
          <div className="tick">
            <Icon name="check" size={22} />
          </div>
          <b>Already reported for today</b>
          <p>
            Ticket <b>{existing.id}</b> ·{' '}
            {existing.resolution === 'redelivery' ? 'Re-delivery tonight' : 'Refund to next bill'}
          </p>
          <span className="status-pill">{existing.status}</span>
          <button className="btn btn-primary" onClick={close}>
            Okay
          </button>
        </div>
      ) : (
        <>
          <p className="sheet-note">
            Dinner for <b>{fmtLong(today)}</b> has not arrived? Choose what you want. No refund for taste or skips.
          </p>
          <button className="option-card" onClick={() => report('redelivery')}>
            <span className="option-ico">
              <Icon name="swap" size={18} />
            </span>
            <span>
              <b>Re-deliver tonight</b>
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
  const options = KITCHENS.filter((k) => k.id !== plan.kitchenId);

  async function swap(id) {
    const res = await callTool('swap_kitchen', { kitchenId: id });
    if (res.success) {
      showToast(`${res.data.message} · ${res.data.pricing.monthlyLabel}/month`);
      close();
    } else {
      showToast(res.error);
    }
  }

  const loc = resolveLocation(state, plan.locationId);

  return (
    <Sheet title="Swap kitchen" onClose={close}>
      <p className="sheet-note">
        Move to another verified kitchen. Same drop mode (<b>{dropModeLabel(mode)}</b>), new price from next bill.
      </p>
      {options.map((k) => {
        const r = getRating(k, state.reviews, plan.locationId);
        return (
          <div className="swap-row" key={k.id}>
            <span className="avatar sm" style={{ background: k.color }}>
              {k.id}
            </span>
            <div className="swap-info">
              <b>{k.name}</b>
              <small>
                {distanceFor(k, loc)} km · ★ {fmtRating(r.avg)} ({r.count})
              </small>
              <small>
                {formatRs(perMeal(k, mode))}/meal · {formatRs(monthlyTotal(k, mode))}/mo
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
