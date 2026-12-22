import { MEAL_OPTIONS, MEAL_SLOTS, PLAN_DAYS, ADDON_ITEMS } from '../data/dummy';
import { addDaysISO } from './dates';

export function mealOptionById(id) {
  return MEAL_OPTIONS.find((o) => o.id === id) || MEAL_OPTIONS[0];
}

export function optionForPlan(plan) {
  if (plan?.mealOption) return mealOptionById(plan.mealOption);
  return MEAL_OPTIONS[0];
}

export function slotInfo(slotId) {
  return MEAL_SLOTS[slotId] || MEAL_SLOTS.dinner;
}

export function addonById(id) {
  return ADDON_ITEMS.find((a) => a.id === id) || null;
}

// Extra meal slots that were skipped or paused: these are added to the end.
export function savedMealsCount(plan) {
  if (!plan) return 0;
  const skips = Array.isArray(plan.skips) ? plan.skips.length : 0;
  const paused = Array.isArray(plan.pausedDates) ? plan.pausedDates.length : 0;
  const perDay = plan.mealsPerDay || 1;
  return skips + paused * perDay;
}

// Every cycle is 30 days: 2 meals/day = 60 meals, 1 meal/day = 30 meals.
// Skipped/paused meals are added to the end, so they push the end date out.
export function mealsPerCycle(plan) {
  if (plan?.mealsPerCycle) return plan.mealsPerCycle;
  const opt = optionForPlan(plan);
  return opt.meals;
}

export function planEndDate(plan) {
  if (!plan?.startDate) return null;
  const perDay = plan.mealsPerDay || 1;
  const cycleMeals = mealsPerCycle(plan);
  const totalSlots = (plan.month || 1) * cycleMeals + savedMealsCount(plan);
  const days = Math.ceil(totalSlots / perDay);
  return addDaysISO(plan.startDate, days - 1);
}

export function endDateFor(baseStartDate, mealOptionId) {
  const opt = mealOptionById(mealOptionId);
  return addDaysISO(baseStartDate, PLAN_DAYS - 1);
}

export function baseDaysFor() {
  return PLAN_DAYS;
}

export function mealsForOption(mealOptionId) {
  return mealOptionById(mealOptionId).meals;
}

export function slotTimingText(plan) {
  const opt = optionForPlan(plan);
  return opt.time;
}
