import Icon from '../components/Icon';
import { KITCHENS, PLAN_MEALS } from '../data/dummy';
import {
  monthlyTotal,
  perMeal,
  getRating,
  fmtRating,
  formatRs,
  dropRunInfo,
  dropModeLabel,
} from '../lib/pricing';
import { resolveLocation, distanceFor } from '../lib/locations';

export default function KitchensScreen({ state, dropMode, setDropMode, onOpenKitchen, onGoMyTiffin }) {
  const plan = state.plan;
  const loc = resolveLocation(state);
  const planKitchen = plan ? KITCHENS.find((k) => k.id === plan.kitchenId) : null;
  const mode = plan ? plan.dropMode : dropMode;
  const maxSave = Math.max(...KITCHENS.map((k) => (k.delivery.door - k.delivery.building) * PLAN_MEALS));

  return (
    <>
      <div className="screen-head">
        <h2>Compare kitchens</h2>
        <p>
          {loc.label} · {PLAN_MEALS}-meal plan · 1 or 2 meals a day
        </p>
      </div>

      {plan && planKitchen && (
        <button className="plan-banner" onClick={onGoMyTiffin}>
          <span className="plan-banner-ico">
            <Icon name="bowl" size={18} />
          </span>
          <span className="plan-banner-txt">
            <b>
              Your plan: {planKitchen.name} · {dropModeLabel(plan.dropMode)}
            </b>
            <small>{formatRs(monthlyTotal(planKitchen, plan.dropMode))} for 60 meals, before GST · tap to manage</small>
          </span>
          <Icon name="chevronRight" size={16} />
        </button>
      )}

      {!plan && (
        <>
          <div className="segmented" role="tablist" aria-label="Drop mode">
            <button className={dropMode === 'door' ? 'on' : ''} onClick={() => setDropMode('door')}>
              PG door
            </button>
            <button className={dropMode === 'building' ? 'on' : ''} onClick={() => setDropMode('building')}>
              Building drop · save up to {formatRs(maxSave)}
            </button>
          </div>
          <p className="mode-note">
            <Icon name="users" size={13} /> {dropRunInfo(dropMode)}
          </p>
        </>
      )}

      {plan && (
        <p className="mode-note">
          <Icon name="users" size={13} /> Your drop: {dropRunInfo(plan.dropMode)}
        </p>
      )}

      <div className="kitchen-list">
        {KITCHENS.map((k) => {
          const r = getRating(k, state.reviews, loc.id);
          const isMine = plan?.kitchenId === k.id;
          return (
            <button
              key={k.id}
              className={'kitchen-card' + (isMine ? ' mine' : '')}
              onClick={() => onOpenKitchen(k.id)}
            >
              <div className="kitchen-top">
                <span className="avatar" style={{ background: k.color }}>
                  {k.short.charAt(0)}
                </span>
                <div className="kitchen-name">
                  <b>
                    {k.name} {isMine && <span className="mine-chip">Your kitchen</span>}
                  </b>
                  <small>
                    <Icon name="pin" size={12} /> {distanceFor(k, loc)} km from {loc.area} · {k.subtitle}
                  </small>
                </div>
                <span className="rating-pill">
                  <Icon name="star" size={12} /> {fmtRating(r.avg)} <em>({r.count})</em>
                </span>
              </div>

              <div className="kitchen-tags">
                <span className="fssai-chip">
                  <Icon name="shield" size={11} /> {k.fssai}
                </span>
                {k.widerMenu && <span className="tag-chip purple">Wider menu</span>}
              </div>

              <div className="kitchen-bottom">
                <div className="price-block">
                  <small>{formatRs(perMeal(k, mode))}/meal</small>
                  <b>
                    {formatRs(monthlyTotal(k, mode))}
                    <span>/60 meals</span>
                  </b>
                  <em>before GST · food + delivery + fee</em>
                </div>
                <span className="view-cta">
                  {isMine ? 'Manage' : plan ? 'View / swap' : 'View menu'} <Icon name="chevronRight" size={14} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="fineprint">
        Kitchens, distances and ratings are dummy data for {loc.label} · Delivery charged at cost (never below it) ·
        Swiggy plan fee ₹6 a meal · GST 5% vs 18% pending.
      </p>
    </>
  );
}
