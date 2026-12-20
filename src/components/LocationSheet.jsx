import { useState } from 'react';
import Sheet from './Sheet';
import Icon from './Icon';
import { callTool } from '../mcp/client';
import { TARGET_SIGNUPS } from '../data/dummy';
import { groupedLocations, resolveLocation } from '../lib/locations';

export default function LocationSheet({ state, close, showToast, onChanged }) {
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [busy, setBusy] = useState(false);

  const groups = groupedLocations(state);
  const planLocked = !!state.plan;
  const planLoc = planLocked ? resolveLocation(state, state.plan.locationId) : null;

  async function choose(payload, fallbackMessage) {
    if (busy) return;
    setBusy(true);
    const res = await callTool('set_location', payload);
    setBusy(false);
    if (res.success) {
      showToast(`Area set to ${res.data.label}`);
      if (onChanged) onChanged();
      close();
    } else {
      showToast(res.error || fallbackMessage);
    }
  }

  function useCustom() {
    if (area.trim().length < 2) {
      showToast('Enter your area or locality name');
      return;
    }
    choose({ custom: { area, city } });
  }

  return (
    <Sheet title="Choose your area" onClose={close}>
      <p className="sheet-note">
        Tiffin Zone opens zone by zone. Pick your PG area to see kitchens, prices and the waitlist near you.
      </p>

      {planLocked && (
        <div className="plan-lock-note">
          <Icon name="pin" size={14} />
          <span>
            You have an active plan in <b>{planLoc.area}</b>. You can change your area after the plan ends.
          </span>
        </div>
      )}

      {groups.map((g) => (
        <div className="loc-group" key={g.city}>
          <div className="loc-city">{g.city}</div>
          {g.locations.map((l) => {
            const count = state.waitlistCounts[l.id] ?? l.seedSignups ?? 0;
            const active = l.id === state.locationId;
            const disabled = busy || (planLocked && !active);
            return (
              <button
                key={l.id}
                className={'loc-row' + (active ? ' on' : '')}
                disabled={disabled}
                onClick={() => choose({ locationId: l.id })}
              >
                <span className="loc-radio">{active && <Icon name="check" size={12} />}</span>
                <span className="loc-txt">
                  <b>
                    {l.area}
                    {l.pilotZone && <span className="mini-chip">Pilot zone</span>}
                    {l.custom && <span className="tag-chip">Your area</span>}
                  </b>
                  <small>
                    {l.city} · waitlist {Math.min(count, 99)}/{TARGET_SIGNUPS}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      ))}

      <div className="loc-custom">
        <div className="loc-city">Somewhere else?</div>
        <div className="field">
          <label htmlFor="loc-area">Area / locality</label>
          <input
            id="loc-area"
            value={area}
            disabled={planLocked || busy}
            onChange={(e) => setArea(e.target.value)}
            placeholder="e.g. Kothrud"
          />
        </div>
        <div className="field">
          <label htmlFor="loc-city">City</label>
          <input
            id="loc-city"
            value={city}
            disabled={planLocked || busy}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Pune"
          />
        </div>
        <button className="btn btn-soft" disabled={planLocked || busy} onClick={useCustom}>
          <Icon name="pin" size={16} />
          {busy ? 'Setting area…' : 'Use this area'}
        </button>
      </div>
    </Sheet>
  );
}
