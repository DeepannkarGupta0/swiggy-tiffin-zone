const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function pad(n) {
  return String(n).padStart(2, '0');
}

export function toISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromISO(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayISO() {
  return toISO(new Date());
}

export function addDaysISO(iso, days) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function fmtShort(iso) {
  const d = fromISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function fmtLong(iso) {
  const d = fromISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function weekdayShort(iso) {
  return WEEKDAYS[fromISO(iso).getDay()];
}

export function weekdayLong(iso) {
  return WEEKDAYS_LONG[fromISO(iso).getDay()];
}

// Monday = 0 ... Sunday = 6 (matches WEEK_MENU order)
export function menuIndexForISO(iso) {
  const jsDay = fromISO(iso).getDay();
  return (jsDay + 6) % 7;
}

export function dayLongWithDate(iso) {
  return `${weekdayLong(iso)}, ${fmtLong(iso)}`;
}
