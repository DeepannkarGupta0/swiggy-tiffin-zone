import { PLAN_MEALS, PLATFORM_FEE_PER_MEAL } from '../data/dummy';

export function deliveryPerMeal(kitchen, dropMode) {
  return dropMode === 'building' ? kitchen.delivery.building : kitchen.delivery.door;
}

export function perMeal(kitchen, dropMode) {
  return kitchen.food + deliveryPerMeal(kitchen, dropMode) + PLATFORM_FEE_PER_MEAL;
}

// Plan price for a given number of meals. Defaults to the 60-meal (2 meals/day) plan.
export function monthlyTotal(kitchen, dropMode, meals = PLAN_MEALS) {
  return perMeal(kitchen, dropMode) * meals;
}

export function monthlyFood(kitchen, meals = PLAN_MEALS) {
  return kitchen.food * meals;
}

export function monthlyDelivery(kitchen, dropMode, meals = PLAN_MEALS) {
  return deliveryPerMeal(kitchen, dropMode) * meals;
}

export function monthlyFee(meals = PLAN_MEALS) {
  return PLATFORM_FEE_PER_MEAL * meals;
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
