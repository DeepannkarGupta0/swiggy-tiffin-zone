import { LOCATIONS, DEFAULT_LOCATION_ID } from '../data/dummy';

export function allLocations(state) {
  return [...LOCATIONS, ...(state.customLocations || [])];
}

export function resolveLocation(state, id) {
  const wanted = id || state.locationId || DEFAULT_LOCATION_ID;
  return allLocations(state).find((l) => l.id === wanted) || LOCATIONS[0];
}

export function distanceFor(kitchen, location) {
  return location?.distances?.[kitchen.id] ?? kitchen.distanceKm;
}

export function groupedLocations(state) {
  const groups = [];
  for (const loc of allLocations(state)) {
    let g = groups.find((x) => x.city === loc.city);
    if (!g) {
      g = { city: loc.city, locations: [] };
      groups.push(g);
    }
    g.locations.push(loc);
  }
  return groups;
}

export function labelForArea(area, city) {
  return `${area}, ${city}`;
}
