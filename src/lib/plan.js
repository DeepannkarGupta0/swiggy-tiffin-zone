import { MEAL_OPTIONS, MEAL_SLOTS, PLAN_MEALS, ADDON_ITEMS } from '../data/dummy';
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

// End date is driven by meals left, not calendar days:
// 60 meals at 2/day = 30 days, at 1/day = 60 days; every saved meal pushes the end out.
export function planEndDate(plan) {
  if (!plan?.startDate) return null;
  const perDay = plan.mealsPerDay || 1;
  const monthMeals = (plan.month || 1) * PLAN_MEALS;
  const totalSlots = monthMeals + savedMealsCount(plan);
  const days = Math.ceil(totalSlots / perDay);
  return addDaysISO(plan.startDate, days - 1);
}

export function endDateFor(baseStartDate, mealOptionId) {
  const opt = mealOptionById(mealOptionId);
  return addDaysISO(baseStartDate, Math.ceil(PLAN_MEALS / opt.mealsPerDay) - 1);
}

export function baseDaysFor(mealOptionId) {
  const opt = mealOptionById(mealOptionId);
  return Math.ceil(PLAN_MEALS / opt.mealsPerDay);
}

export function slotTimingText(plan) {
  const opt = optionForPlan(plan);
  return opt.time;
}
