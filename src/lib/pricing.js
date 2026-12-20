import { PLAN_MEALS, PLATFORM_FEE_PER_MEAL } from '../data/dummy';

export function deliveryPerMeal(kitchen, dropMode) {
  return dropMode === 'building' ? kitchen.delivery.building : kitchen.delivery.door;
}

export function perMeal(kitchen, dropMode) {
  return kitchen.food + deliveryPerMeal(kitchen, dropMode) + PLATFORM_FEE_PER_MEAL;
}

export function monthlyTotal(kitchen, dropMode) {
  return perMeal(kitchen, dropMode) * PLAN_MEALS;
}

export function monthlyFood(kitchen) {
  return kitchen.food * PLAN_MEALS;
}

export function monthlyDelivery(kitchen, dropMode) {
  return deliveryPerMeal(kitchen, dropMode) * PLAN_MEALS;
}

export function monthlyFee() {
  return PLATFORM_FEE_PER_MEAL * PLAN_MEALS;
}

export function formatRs(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

export function getRating(kitchen, reviews, locationId) {
  const list = reviews.filter((r) => r.kitchenId === kitchen.id && r.locationId === locationId);
  const count = kitchen.baseCount + list.length;
  const sum = kitchen.baseSum + list.reduce((s, r) => s + r.stars, 0);
  return { avg: count ? sum / count : 0, count };
}

export function fmtRating(avg) {
  return Number(avg).toFixed(1);
}

export function dropModeLabel(mode) {
  return mode === 'building' ? 'Building drop' : 'PG door';
}

export function dropRunInfo(mode) {
  return mode === 'building'
    ? 'Dropped at your building point · ~20 tiffins per run · needs 8+ neighbours'
    : 'Delivered to your PG door · ~15 tiffins per run';
}
