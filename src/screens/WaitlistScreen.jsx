import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { callTool } from '../mcp/client';
import { pgOptions, TARGET_SIGNUPS, REAL_DATA } from '../data/dummy';
import { resolveLocation } from '../lib/locations';

export default function WaitlistScreen({ state, showToast, onExplore, onGoMyTiffin, onOpenLocation }) {
  const loc = resolveLocation(state);
  const pgList = pgOptions(loc.area);

  const [name, setName] = useState(state.user?.name || '');
  const [phone, setPhone] = useState(state.user?.phone || '');
  const [pg, setPg] = useState(
    state.user && state.user.locationId === loc.id ? state.user.pg : pgList[0]
  );
  const [busy, setBusy] = useState(false);

  const count = state.waitlistCounts[loc.id] ?? loc.seedSignups ?? 0;
  const joined = !!state.user && state.user.locationId === loc.id;
  const unlocked = count >= TARGET_SIGNUPS;
  const pct = Math.min(100, Math.round((count / TARGET_SIGNUPS) * 100));
  const remaining = TARGET_SIGNUPS - count;

  useEffect(() => {
    if (joined) document.querySelector('.screen-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [joined, loc.id]);

  useEffect(() => {
    const u = state.user;
    setPg(u && u.locationId === loc.id ? u.pg : pgOptions(loc.area)[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.id]);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await callTool('join_waitlist', { name, phone, pg });
    setBusy(false);
    if (res.success) {
      showToast(
        res.data.unlocked
          ? `Pilot unlocked in ${loc.area}! ${TARGET_SIGNUPS} of ${TARGET_SIGNUPS} sign-ups.`
          : `You're #${res.data.position} on the ${loc.area} waitlist`
      );
    } else {
      showToast(res.error);
    }
  }

  return (
    <>
      <div className="hero">
        <span className="eyebrow">TIFFIN ZONE · {loc.area.toUpperCase()}</span>
        <h1>Home-style meals, one plan price.</h1>
        <p>
          Fresh tiffins from a verified kitchen near your PG in {loc.area}. A 30-day plan — pick 1 meal a day (30
          meals) or 2 meals a day (60 meals): lunch ~1 pm, dinner ~8 pm.
        </p>
        <div className="hero-chips">
          <span>30-day plan</span>
          <span>1 or 2 meals a day</span>
          <span>
            {loc.area}, {loc.city}
          </span>
        </div>
      </div>

      <div className="card pilot-card">
        <div className="row-between">
          <div>
            <b className="card-title">{loc.area} tiffin pilot</b>
            <p className="card-sub">Pilot starts when 30 students join</p>
          </div>
          <span className={'count-pill' + (unlocked ? ' full' : '')}>
            {count}/{TARGET_SIGNUPS}
          </span>
        </div>
        <div className="progress">
          <i style={{ width: pct + '%' }} />
        </div>
        <p className="progress-note">
          {unlocked
            ? `30+ sign-ups done in ${loc.area}. The pilot is unlocked — kitchens are open.`
            : `${remaining} more sign-up${remaining === 1 ? '' : 's'} to unlock the pilot.`}
        </p>
        <button className="link-btn area-link" onClick={onOpenLocation}>
          <Icon name="pin" size={13} /> Not in {loc.area}? Pick your area
        </button>
      </div>

      {!joined ? (
        <form className="card form-card" onSubmit={submit}>
          <b className="card-title">Join the waitlist</b>
          <p className="card-sub">
            {loc.label} · free, no payment now — your seat is saved.
          </p>
          <div className="field">
            <label htmlFor="wl-name">Your name</label>
            <input
              id="wl-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ravi Kumar"
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="wl-phone">Mobile number</label>
            <input
              id="wl-phone"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit number"
            />
          </div>
          <div className="field">
            <label htmlFor="wl-pg">Your PG / building in {loc.area}</label>
            <select id="wl-pg" value={pg} onChange={(e) => setPg(e.target.value)}>
              {pgList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving your seat…' : 'Join waitlist — free'}
          </button>
        </form>
      ) : (
        <div className="card joined-card">
          <div className="tick">
            <Icon name="check" size={24} />
          </div>
          <b className="joined-title">You&apos;re #{count} on the {loc.area} waitlist</b>
          <p className="card-sub">
            Hi {state.user.name}, your seat at {state.user.pg} is saved.
          </p>
          {unlocked && (
            <div className="unlock-banner">
              <Icon name="star" size={15} />
              {count} of {TARGET_SIGNUPS} sign-ups — pilot unlocked in {loc.area}!
            </div>
          )}
          {state.plan ? (
            <>
              <button className="btn btn-primary" onClick={onGoMyTiffin}>
                <Icon name="bowl" size={18} /> Go to My Tiffin
              </button>
              <button className="btn btn-ghost" onClick={onExplore}>
                Compare kitchens
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={onExplore}>
              Compare kitchens &amp; pick a plan
            </button>
          )}
        </div>
      )}

      <div className="why-head">Why Tiffin Zone</div>
      <div className="why-card">
        <span className="why-ico">
          <Icon name="bowl" size={18} />
        </span>
        <div>
          <b>One price for 30 days</b>
          <small>30 meals or 60 meals — food, delivery and Swiggy fee in one number, shown before you pay.</small>
        </div>
      </div>
      <div className="why-card">
        <span className="why-ico">
          <Icon name="pause" size={18} />
        </span>
        <div>
          <b>Don&apos;t like a meal? Change it</b>
          <small>Swap it with a Swiggy add-on for extra, or skip it — the meal is added to your plan&apos;s end.</small>
        </div>
      </div>
      <div className="why-card">
        <span className="why-ico">
          <Icon name="shield" size={18} />
        </span>
        <div>
          <b>Missed a meal? Covered</b>
          <small>Pick a re-delivery today or a refund in your next bill.</small>
        </div>
      </div>

      <details className="data-box">
        <summary>
          <span className="data-sum-ico">
            <Icon name="chat" size={16} />
          </span>
          <span className="data-sum-txt">
            <b>The real numbers behind Tiffin Zone</b>
            <small>{REAL_DATA.length} verified facts with sources · Dec 2026</small>
          </span>
          <Icon name="chevronDown" size={16} className="data-chev" />
        </summary>
        <div className="data-list">
          {REAL_DATA.map((d, i) => (
            <div className="data-row" key={i}>
              <div className="data-stat">{d.stat}</div>
              <div className="data-txt">
                <p>{d.label}</p>
                {d.url ? (
                  <a href={d.url} target="_blank" rel="noreferrer">
                    {d.source} ↗
                  </a>
                ) : (
                  <span className="data-src">{d.source}</span>
                )}
              </div>
            </div>
          ))}
          <p className="data-fine">
            Facts are real and cited; Tiffin Zone kitchens, prices and waitlist numbers in this prototype are dummy.
          </p>
        </div>
      </details>

      <p className="fineprint">
        Prototype with dummy data · Kitchen prices are illustrative and before GST (5% vs 18% pending) · Real Raipur
        tiffin prices are in the section above.
      </p>
    </>
  );
}
