import { useState } from 'react';
import Icon from '../components/Icon';
import { Stars } from '../components/Stars';
import { callTool } from '../mcp/client';
import { KITCHENS, REVIEW_TAGS } from '../data/dummy';
import { getRating, fmtRating } from '../lib/pricing';
import { fmtLong } from '../lib/dates';
import { resolveLocation } from '../lib/locations';

const STAR_WORDS = { 1: 'Poor', 2: 'Not great', 3: 'Okay', 4: 'Good', 5: 'Loved it' };

export default function ReviewsScreen({
  state,
  selectedId,
  setSelectedId,
  composeOnOpen,
  onComposeDone,
  showToast,
  onGoWaitlist,
}) {
  const [writing, setWriting] = useState(!!composeOnOpen);
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const loc = resolveLocation(state);
  const kitchen = KITCHENS.find((k) => k.id === selectedId) || KITCHENS[0];
  const rating = getRating(kitchen, state.reviews, loc.id);
  const isSubscriber = !!(
    state.plan &&
    state.plan.locationId === loc.id &&
    state.plan.kitchenId === kitchen.id
  );
  const reviews = state.reviews
    .filter((r) => r.kitchenId === kitchen.id && r.locationId === loc.id)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

  function chooseKitchen(id) {
    setSelectedId(id);
    setStars(0);
    setTags([]);
    setText('');
  }

  function startWriting() {
    if (!state.user) {
      showToast('Join the waitlist first to write a review');
      onGoWaitlist();
      return;
    }
    setWriting((w) => !w);
  }

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (!stars) {
      showToast('Pick a star rating first');
      return;
    }
    setBusy(true);
    const res = await callTool('submit_review', {
      kitchenId: kitchen.id,
      stars,
      tags,
      text,
    });
    setBusy(false);
    if (res.success) {
      showToast(res.data.review.verified ? 'Review posted with Verified badge' : 'Review posted');
      setStars(0);
      setTags([]);
      setText('');
      setWriting(false);
      onComposeDone();
    } else {
      showToast(res.error);
    }
  }

  return (
    <>
      <div className="screen-head">
        <h2>Reviews</h2>
        <p>
          {loc.label} · rated every month · students only
        </p>
      </div>

      <div className="pill-row">
        {KITCHENS.map((k) => {
          const r = getRating(k, state.reviews, loc.id);
          return (
            <button
              key={k.id}
              className={'k-pill' + (k.id === kitchen.id ? ' on' : '')}
              onClick={() => chooseKitchen(k.id)}
            >
              <span className="avatar xs" style={{ background: k.color }}>
                {k.id}
              </span>
              {k.name.replace('Kitchen ', 'K')}
              <em>★ {fmtRating(r.avg)}</em>
            </button>
          );
        })}
      </div>

      <div className="card rating-card">
        <div className="rating-big">
          <b>{fmtRating(rating.avg)}</b>
          <div>
            <Stars value={rating.avg} size={16} />
            <small>
              {rating.count} ratings for {kitchen.name} in {loc.area}
            </small>
          </div>
        </div>
        <button className="btn btn-soft" onClick={startWriting}>
          <Icon name={writing ? 'x' : 'chat'} size={16} />
          {writing ? 'Close review form' : `Write a review for ${kitchen.name}`}
        </button>
        {!isSubscriber && (
          <p className="bill-note">
            {state.plan
              ? `Your plan is with ${KITCHENS.find((k) => k.id === state.plan.kitchenId)?.name}. Only subscribers of ${kitchen.name} get the “Verified subscriber” badge.`
              : `Join a plan with ${kitchen.name} to get the “Verified subscriber” badge.`}
          </p>
        )}
      </div>

      {writing && state.user && (
        <form className="card review-form" onSubmit={submit}>
          <b className="card-title">Rate {kitchen.name}</b>
          {isSubscriber ? (
            <p className="card-sub">
              You&apos;re a subscriber — this review gets the <b>Verified</b> badge.
            </p>
          ) : (
            <p className="card-sub">Reviews help other students pick a kitchen. Only subscribers get the Verified badge.</p>
          )}

          <div className="star-picker" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className={n <= stars ? 'on' : ''}
                onClick={() => setStars(n)}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
              >
                <Icon name={n <= stars ? 'star' : 'starLine'} size={30} />
              </button>
            ))}
            <span className="star-word">{stars ? STAR_WORDS[stars] : 'Tap to rate'}</span>
          </div>

          <div className="tag-label">What stood out?</div>
          <div className="chip-wrap">
            {REVIEW_TAGS.map((t) => (
              <button
                type="button"
                key={t}
                className={'pick-chip' + (tags.includes(t) ? ' on' : '')}
                onClick={() => toggleTag(t)}
              >
                {tags.includes(t) ? '✓ ' : '+ '}
                {t}
              </button>
            ))}
          </div>

          <div className="field">
            <label htmlFor="review-text">
              Your review <small>(optional)</small>
            </label>
            <textarea
              id="review-text"
              rows={3}
              maxLength={400}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="How were the taste, portion and delivery time?"
            />
          </div>

          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Posting…' : 'Post review'}
          </button>
        </form>
      )}

      <div className="review-list">
        {reviews.length === 0 && (
          <div className="card empty-reviews">
            <b>No written reviews in {loc.area} yet</b>
            <p>
              Be the first student to rate {kitchen.name} here. Your review will help other students in {loc.area} pick
              a kitchen.
            </p>
          </div>
        )}
        {reviews.map((r) => (
          <div className="card review-card" key={r.id}>
            <div className="review-top">
              <span className="avatar reviewer">{r.author.charAt(0)}</span>
              <div className="review-who">
                <b>
                  {r.author}
                  {state.user && r.author === state.user.name && <span className="you-chip">You</span>}
                </b>
                <small>{fmtLong(r.date)}</small>
              </div>
            </div>
            <div className="review-stars-row">
              <Stars value={r.stars} size={14} />
              {r.verified && (
                <span className="verified-chip">
                  <Icon name="check" size={10} /> Verified subscriber
                </span>
              )}
            </div>
            {r.tags.length > 0 && (
              <div className="chip-wrap">
                {r.tags.map((t) => (
                  <span className="tag-chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            )}
            {r.text && <p className="review-text">{r.text}</p>}
          </div>
        ))}
      </div>

      <p className="fineprint">
        Kitchen rated monthly · low ratings mean the kitchen can be swapped · Written reviews shown for {loc.label} ·
        Dummy reviews seeded for the prototype.
      </p>
    </>
  );
}
