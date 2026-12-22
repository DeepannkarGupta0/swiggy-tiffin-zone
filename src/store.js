import { SEED_REVIEWS, LOCATIONS, DEFAULT_LOCATION_ID } from './data/dummy';

const STORAGE_KEY = 'tiffin-zone-state-v4';

function freshState() {
  const waitlistCounts = {};
  LOCATIONS.forEach((l) => {
    waitlistCounts[l.id] = l.seedSignups;
  });
  return {
    locationId: DEFAULT_LOCATION_ID,
    customLocations: [],
    waitlistCounts,
    user: null,
    plan: null,
    reviews: SEED_REVIEWS,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.locationId === 'string' &&
        parsed.waitlistCounts &&
        typeof parsed.waitlistCounts === 'object' &&
        Array.isArray(parsed.customLocations) &&
        Array.isArray(parsed.reviews) &&
        'plan' in parsed
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore bad storage
  }
  return freshState();
}

let state = load();
const listeners = new Set();

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage may be unavailable; keep in memory
  }
}

function emit() {
  listeners.forEach((fn) => fn());
}

export function setState(next) {
  state = next;
  persist();
  emit();
}

export function resetStore() {
  state = freshState();
  persist();
  emit();
}
